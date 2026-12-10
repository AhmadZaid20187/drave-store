import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { CATEGORIES } from "@/lib/constants";
import { PRODUCTS } from "@/models/product";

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

// Only the fields ProductCard needs, as plain objects (no ObjectId)
function toCardProduct(p) {
  return {
    id: p._id.toString(),
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    image: p.images[0],
    colors: p.colors,
  };
}

const CARD_FIELDS = {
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

// Categories that have at least one active product, in the CATEGORIES order
export async function getShopCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const db = await getDb();
  const used = await db.collection(PRODUCTS).distinct("category", { isActive: true });
  return CATEGORIES.filter((category) => used.includes(category));
}
