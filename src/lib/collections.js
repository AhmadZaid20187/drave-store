import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { imageUrl } from "@/lib/images";
import { CARD_FIELDS, toCardProduct } from "@/lib/products";
import { COLLECTIONS } from "@/models/collection";
import { PRODUCTS } from "@/models/product";

// Collection reads for the store pages. Server only.
// Cached with two tags: "collections" (admin saves a collection) and
// "products" (a product is hidden, renamed or deleted), so either change
// refreshes these pages straight away. Only active products are counted/shown.

const SLUG = /^[a-z0-9-]{1,100}$/;
const ORDER = { sortOrder: 1, createdAt: -1, _id: 1 };

// Banner card data with the number of active products, via one aggregation
async function listCollections(match, limit) {
  const db = await getDb();
  const pipeline = [
    { $match: match },
    { $sort: ORDER },
    ...(limit ? [{ $limit: limit }] : []),
    {
      $lookup: {
        from: PRODUCTS,
        let: { ids: "$productIds" },
        pipeline: [
          { $match: { $expr: { $in: ["$_id", "$$ids"] }, isActive: true } },
          { $count: "count" },
        ],
        as: "active",
      },
    },
    { $project: { name: 1, slug: 1, description: 1, bannerImage: 1, productCount: { $ifNull: [{ $first: "$active.count" }, 0] } } },
  ];
  const rows = await db.collection(COLLECTIONS).aggregate(pipeline).toArray();
  return rows.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    description: c.description,
    bannerImage: imageUrl(c.bannerImage),
    productCount: c.productCount,
  }));
}

// /collections: every active collection
export async function getActiveCollections() {
  "use cache";
  cacheLife("hours");
  cacheTag("collections", "products");
  return listCollections({ isActive: true });
}

// Homepage: featured active collections
export async function getFeaturedCollections(limit = 3) {
  "use cache";
  cacheLife("hours");
  cacheTag("collections", "products");
  return listCollections({ isActive: true, isFeatured: true }, limit);
}

// generateStaticParams and the sitemap
export async function getActiveCollectionSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("collections");

  const db = await getDb();
  const rows = await db
    .collection(COLLECTIONS)
    .find({ isActive: true }, { projection: { slug: 1, updatedAt: 1 } })
    .toArray();
  return rows.map((c) => ({ slug: c.slug, updatedAt: c.updatedAt?.toISOString() ?? null }));
}

// One active collection with its active products in the chosen order, or null
export async function getCollectionBySlug(slug) {
  "use cache";
  cacheLife("hours");
  cacheTag("collections", "products");

  if (typeof slug !== "string" || !SLUG.test(slug)) return null;

  const db = await getDb();
  const collection = await db.collection(COLLECTIONS).findOne({ slug, isActive: true });
  if (!collection) return null;

  const found = await db
    .collection(PRODUCTS)
    .find({ _id: { $in: collection.productIds }, isActive: true }, { projection: CARD_FIELDS })
    .toArray();
  const byId = new Map(found.map((p) => [p._id.toString(), p]));
  const products = collection.productIds
    .map((id) => byId.get(id.toString()))
    .filter(Boolean)
    .map(toCardProduct);

  return {
    id: collection._id.toString(),
    name: collection.name,
    slug: collection.slug,
    description: collection.description,
    bannerImage: imageUrl(collection.bannerImage),
    products,
  };
}
