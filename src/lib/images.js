import { isAllowedImageUrl } from "./image-hosts.js";

// Product and collection images. Safe for the browser, the server and
// scripts/seed.js (relative imports only, no secrets).
//
// An image is stored as { url, publicId }:
//   - uploaded to Cloudinary: publicId like "drave/products/abc123"
//   - an older plain URL or /images/... path: publicId null
// Old documents may still hold a plain string; toImage() reads both, so they
// keep working without a migration.

export const CLOUD_NAME = (process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "").trim();

// Upload folders. The signature route only signs these, and saved publicIds
// must start with one, so an image can only ever be deleted from its own folder.
export const UPLOAD_FOLDERS = { products: "drave/products", collections: "drave/collections" };

export const UPLOAD_RULES = {
  types: ["image/jpeg", "image/png", "image/webp"],
  formats: "jpg,png,webp", // what Cloudinary itself accepts (signed)
  maxBytes: 5 * 1024 * 1024,
  label: "JPG, PNG or WebP, up to 5 MB each",
};

// Any stored value -> { url, publicId } (or null when empty)
export function toImage(value) {
  if (!value) return null;
  if (typeof value === "string") return { url: value, publicId: null };
  if (typeof value === "object" && typeof value.url === "string") {
    return { url: value.url, publicId: typeof value.publicId === "string" ? value.publicId : null };
  }
  return null;
}

// Any stored value -> its URL (or null)
export function imageUrl(value) {
  return toImage(value)?.url ?? null;
}

// https://res.cloudinary.com/<our cloud>/image/upload/...
function ownUploadPrefix() {
  return CLOUD_NAME ? `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/` : null;
}

export function isCloudinaryUrl(url) {
  const prefix = ownUploadPrefix();
  return Boolean(prefix && typeof url === "string" && url.startsWith(prefix));
}

// Rules for a saved image. folder: "products" or "collections".
// A publicId must sit in that folder and match the URL, so nobody can point a
// product at (and later delete) some other file in the Cloudinary account.
export function checkImage(value, folder) {
  const image = toImage(value);
  if (!image || !isAllowedImageUrl(image.url)) return false;
  if (image.publicId === null) return true; // older plain URL or local path
  const base = UPLOAD_FOLDERS[folder];
  return (
    Boolean(base) &&
    /^[a-zA-Z0-9/_-]{1,200}$/.test(image.publicId) &&
    image.publicId.startsWith(`${base}/`) &&
    isCloudinaryUrl(image.url) &&
    image.url.includes(`/${image.publicId}.`)
  );
}

// Delivery sizes. Cloudinary resizes on its CDN (f_auto picks WebP/AVIF,
// q_auto the quality), so next/image doesn't have to.
//   fill:  cropped to 3:4 around the subject (cards, gallery, thumbnails)
//   limit: scaled down, never cropped (banners)
const CROPS = {
  fill: (w) => `c_fill,g_auto,ar_3:4,w_${w}`,
  limit: (w) => `c_limit,w_${w}`,
};

// Inserts a transformation into one of our Cloudinary URLs; other URLs are returned as they are
export function cloudinaryUrl(url, { width, crop = "limit", quality = "auto" }) {
  if (!isCloudinaryUrl(url)) return url;
  const prefix = ownUploadPrefix();
  const transform = `${(CROPS[crop] ?? CROPS.limit)(Math.round(width))},f_auto,q_${quality}`;
  return `${prefix}${transform}/${url.slice(prefix.length)}`;
}
