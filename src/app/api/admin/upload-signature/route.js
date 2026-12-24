import { NextResponse } from "next/server";
import { isCloudinaryConfigured, signUpload } from "@/lib/cloudinary";
import { UPLOAD_FOLDERS } from "@/lib/images";
import { checkRateLimit } from "@/lib/rate-limit";
import { getAdmin } from "@/lib/session";

// POST /api/admin/upload-signature  { folder: "products" | "collections" }
// Admins only. Returns what the browser needs to upload one or more files
// straight to Cloudinary (signature, timestamp, api key, folder), so big
// files never pass through this server. The API secret stays here.

const noStore = { "Cache-Control": "no-store" };

export async function POST(request) {
  const admin = await getAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Only admins can upload images. Please sign in again." }, { status: 401, headers: noStore });
  }
  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Image upload isn't set up yet. Add the CLOUDINARY_* values to the environment." },
      { status: 503, headers: noStore }
    );
  }

  const limited = await checkRateLimit("upload", admin.id);
  if (limited) return limited;

  const body = await request.json().catch(() => null);
  const folder = body?.folder;
  if (typeof folder !== "string" || !Object.hasOwn(UPLOAD_FOLDERS, folder)) {
    return NextResponse.json({ error: "Unknown upload folder." }, { status: 400, headers: noStore });
  }

  return NextResponse.json(signUpload(folder), { headers: noStore });
}
