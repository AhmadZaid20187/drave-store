import "server-only";
import { getDb } from "@/lib/db";
import { destroyImages } from "@/lib/cloudinary";
import { COLLECTIONS } from "@/models/collection";
import { ORDERS } from "@/models/order";
import { PRODUCTS } from "@/models/product";

// Deletes Cloudinary images that nothing uses any more. Call it after a save
// or delete has finished. An id still used by any product or collection is
// skipped, so a shared image is never deleted by mistake. So is one an order
// still shows (orders keep a copy of the image URL), so order history stays
// complete. Never throws.
export async function deleteUnusedImages(publicIds) {
  const ids = [...new Set(publicIds.filter((id) => typeof id === "string"))];
  if (ids.length === 0) return;

  try {
    const db = await getDb();
    // Order items store the URL, which contains "/<publicId>."
    const urlPatterns = ids.map((id) => new RegExp(`/${id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.`));
    const [products, collections, orders] = await Promise.all([
      db.collection(PRODUCTS).find({ "images.publicId": { $in: ids } }, { projection: { "images.publicId": 1 } }).toArray(),
      db.collection(COLLECTIONS).find({ "bannerImage.publicId": { $in: ids } }, { projection: { "bannerImage.publicId": 1 } }).toArray(),
      db.collection(ORDERS).find({ "items.image": { $in: urlPatterns } }, { projection: { "items.image": 1 } }).toArray(),
    ]);
    const orderUrls = orders.flatMap((o) => o.items.map((item) => item.image ?? ""));
    const inUse = new Set([
      ...products.flatMap((p) => p.images.map((img) => img?.publicId)),
      ...collections.map((c) => c.bannerImage?.publicId),
      ...ids.filter((id) => orderUrls.some((url) => url.includes(`/${id}.`))),
    ]);
    await destroyImages(ids.filter((id) => !inUse.has(id)));
  } catch (error) {
    console.error("Cleaning up images failed:", error);
  }
}
