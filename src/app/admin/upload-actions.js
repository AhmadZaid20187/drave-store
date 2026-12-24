"use server";

import { deleteUnusedImages } from "@/lib/image-cleanup";
import { UPLOAD_FOLDERS } from "@/lib/images";
import { getAdmin } from "@/lib/session";

// Called by ImageUploader when an admin removes an image that was uploaded
// in this form but never saved, so it doesn't stay in Cloudinary unused.
// Images a saved product or collection still uses are never deleted here;
// those are removed when the form is saved (see admin-products/admin-collections).
export async function discardUploadsAction(publicIds) {
  if (!(await getAdmin())) return { error: "Only admins can remove images." };
  if (!Array.isArray(publicIds) || publicIds.length > 20) return { error: "Nothing to remove." };

  const folders = Object.values(UPLOAD_FOLDERS).map((f) => `${f}/`);
  const ids = publicIds.filter(
    (id) => typeof id === "string" && /^[a-zA-Z0-9/_-]{1,200}$/.test(id) && folders.some((f) => id.startsWith(f))
  );
  await deleteUnusedImages(ids);
  return { ok: true };
}
