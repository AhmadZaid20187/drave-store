import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { CATEGORIES } from "@/lib/constants";
import { PRODUCTS } from "@/models/product";
import { imageUrl } from "@/lib/images";

// Product reads for the store pages. Server only.
// Results are cached (tag "products") and refreshed hourly, or straight away
// once the admin dashboard calls updateTag("products").

export const SORTS = {
  newest: { label: "Newest", order: { createdAt: -1, _id: -1 } },
  "price-asc": { label: "Price: Low to High", order: { price: 1, _id: 1 } },
  "price-desc": { label: "Price: High to Low", order: { price: -1, _id: 1 } },
};

const MAX_SEARCH_LENGTH = 60;

// Turns raw URL values into safe, known filter values
export function parseShopFilters(searchParams) {
  const first = (value) => (Array.isArray(value) ? value[0] : value) ?? "";

  const q = first(searchParams.q).trim().slice(0, MAX_SEARCH_LENGTH);
  const category = first(searchParams.category);
  const sort = first(searchParams.sort);

  return {
    q,
    category: CATEGORIES.includes(category) ? category : "",
    sort: SORTS[sort] ? sort : "newest",
  };
}

// Escapes regex special characters so "t-shirt (black)" is matched as plain text
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Only the fields ProductCard needs, as plain objects (no ObjectId).
// Also used by src/lib/collections.js.
export function toCardProduct(p) {
  return {
    id: p._id.toString(),
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    image: imageUrl(p.images[0]),
    colors: p.colors,
  };
}

export const CARD_FIELDS = {
  slug: 1,
  name: 1,
  category: 1,
  price: 1,
  compareAtPrice: 1,
  images: { $slice: 1 },
  colors: 1,
};

export async function getShopProducts({ q, category, sort }) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const filter = { isActive: true };
  if (category) filter.category = category;
  if (q) filter.name = { $regex: escapeRegex(q), $options: "i" };

  const db = await getDb();
  const products = await db
    .collection(PRODUCTS)
    .find(filter, { projection: CARD_FIELDS })
    .sort(SORTS[sort].order)
    .toArray();

  return products.map(toCardProduct);
}

// Homepage rows: "new" = New Arrivals, "bestsellers" = Bestsellers.
// Active products with that flag ticked in the admin, newest first.
const HOME_FLAGS = { new: "isNewArrival", bestsellers: "isBestseller" };

export async function getHomeProducts(kind, limit = 8) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const flag = HOME_FLAGS[kind];
  if (!flag) return [];

  const db = await getDb();
  const products = await db
    .collection(PRODUCTS)
    .find({ isActive: true, [flag]: true }, { projection: CARD_FIELDS })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return products.map(toCardProduct);
}

// Categories that have at least one active product, in the CATEGORIES order
export async function getShopCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const db = await getDb();
  const used = await db.collection(PRODUCTS).distinct("category", { isActive: true });
  return CATEGORIES.filter((category) => used.includes(category));
}

// For src/app/sitemap.js: every active product's slug and last change
export async function getSitemapProducts() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const db = await getDb();
  const products = await db
    .collection(PRODUCTS)
    .find({ isActive: true }, { projection: { slug: 1, updatedAt: 1 } })
    .toArray();

  return products.map((p) => ({ slug: p.slug, updatedAt: p.updatedAt?.toISOString() ?? null }));
}

// Slugs of all active products, for generateStaticParams on /products/[slug]
export async function getActiveProductSlugs() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const db = await getDb();
  const products = await db
    .collection(PRODUCTS)
    .find({ isActive: true }, { projection: { slug: 1 } })
    .toArray();

  return products.map((p) => p.slug);
}

// One active product with everything the product page needs, or null
export async function getProductBySlug(slug) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  if (typeof slug !== "string" || !/^[a-z0-9-]{1,100}$/.test(slug)) return null;

  const db = await getDb();
  const p = await db.collection(PRODUCTS).findOne({ slug, isActive: true });
  if (!p) return null;

  return {
    id: p._id.toString(),
    slug: p.slug,
    name: p.name,
    description: p.description,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    images: p.images.map(imageUrl).filter(Boolean),
    colors: p.colors,
    sizes: p.sizes,
    variants: p.variants.map(({ size, color, stock }) => ({ size, color, stock })),
  };
}

// Up to `limit` other products: same category first, then the newest others
export async function getRelatedProducts(category, excludeSlug, limit = 4) {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const db = await getDb();
  const collection = db.collection(PRODUCTS);
  const base = { isActive: true, slug: { $ne: excludeSlug } };

  const sameCategory = await collection
    .find({ ...base, category }, { projection: CARD_FIELDS })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  let others = [];
  if (sameCategory.length < limit) {
    others = await collection
      .find({ ...base, category: { $ne: category } }, { projection: CARD_FIELDS })
      .sort({ isBestseller: -1, createdAt: -1 })
      .limit(limit - sameCategory.length)
      .toArray();
  }

  return [...sameCategory, ...others].map(toCardProduct);
}
