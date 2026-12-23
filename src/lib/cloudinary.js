import "server-only";
import { v2 as cloudinary } from "cloudinary";
import { UPLOAD_FOLDERS, UPLOAD_RULES } from "@/lib/images";

// Cloudinary on the server: signs browser uploads and deletes images.
// The API secret never leaves the server. Env vars (see .env.example):
// CLOUDINARY_CLOUD_NAME (or NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME), CLOUDINARY_API_KEY,
// CLOUDINARY_API_SECRET. Values are trimmed, so stray spaces in .env don't break it.

const env = (name) => (process.env[name] ?? "").trim();

const config = {
  cloud_name: env("CLOUDINARY_CLOUD_NAME") || env("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME"),
  api_key: env("CLOUDINARY_API_KEY"),
  api_secret: env("CLOUDINARY_API_SECRET"),
};

cloudinary.config({ ...config, secure: true });

export function isCloudinaryConfigured() {
  return Boolean(config.cloud_name && config.api_key && config.api_secret);
}

// Signature for one browser upload into a known folder. Valid for 1 hour
// (Cloudinary's rule). Every field the browser sends, except file and
// api_key, must be signed with exactly these values.
export function signUpload(folderKey) {
  const folder = UPLOAD_FOLDERS[folderKey];
  if (!folder) throw new Error("Unknown upload folder");

  const params = {
    timestamp: Math.round(Date.now() / 1000),
    folder,
    allowed_formats: UPLOAD_RULES.formats,
  };
  const signature = cloudinary.utils.api_sign_request(params, config.api_secret);

  return {
    ...params,
    signature,
    apiKey: config.api_key,
    cloudName: config.cloud_name,
    uploadUrl: `https://api.cloudinary.com/v1_1/${config.cloud_name}/image/upload`,
  };
}

// Deletes images by publicId. Only ids inside our upload folders are touched.
// Never throws: a failed delete leaves an unused file, which is harmless, and
// must not undo the save that removed it.
export async function destroyImages(publicIds) {
  const folders = Object.values(UPLOAD_FOLDERS).map((f) => `${f}/`);
  const ids = [...new Set(publicIds)].filter(
    (id) => typeof id === "string" && folders.some((f) => id.startsWith(f))
  );
  if (ids.length === 0 || !isCloudinaryConfigured()) return;

  const results = await Promise.allSettled(
    ids.map((id) => cloudinary.uploader.destroy(id, { resource_type: "image", invalidate: true }))
  );
  results.forEach((result, i) => {
    if (result.status === "rejected") console.error(`Cloudinary delete failed for ${ids[i]}:`, result.reason);
  });
}
