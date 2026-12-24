import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { CATEGORIES, MAX_PRODUCT_IMAGES, SIZES } from "@/lib/constants";
import { deleteUnusedImages } from "@/lib/image-cleanup";
import { checkImage, imageUrl, toImage } from "@/lib/images";
import { LOW_STOCK_LIMIT } from "@/lib/admin-orders";
import { slugify } from "@/lib/slug";
import { isObjectIdString, parsePage, parseVersion } from "@/lib/validate";
import { COLLECTIONS } from "@/models/collection";
import { ORDERS } from "@/models/order";
import { PRODUCTS, productErrorFields, validateProduct } from "@/models/product";

// Admin side of products: list, read, save and delete. Server only.
// Every page and action that calls these must check requireAdmin()/getAdmin() first.

export const PRODUCT_PAGE_SIZE = 20;
export const MAX_IMAGES = MAX_PRODUCT_IMAGES;
export const MAX_COLORS = 10;
const MAX_STOCK = 100000;
const MAX_PRICE = 1000000; // BDT
const HEX = /^#[0-9a-fA-F]{6}$/;

export class ProductError extends Error {
  constructor(message, { fieldErrors = {}, code = "PRODUCT_ERROR" } = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// --- List ---

export function parseProductFilters(searchParams = {}) {
  const first = (value) => (Array.isArray(value) ? value[0] : value);
  const category = first(searchParams.category);
  const status = first(searchParams.status);
  return {
    q: (first(searchParams.q) ?? "").trim().slice(0, 60),
    category: CATEGORIES.includes(category) ? category : "",
    status: status === "active" || status === "hidden" ? status : "",
    page: parsePage(first(searchParams.page)),
  };
}

// Products newest first, with total stock and the number of low-stock variants
export async function getAdminProducts({ q, category, status, page }) {
  const db = await getDb();
  const match = {};
  if (q) match.name = { $regex: escapeRegex(q), $options: "i" };
  if (category) match.category = category;
  if (status) match.isActive = status === "active";

  const [result] = await db
    .collection(PRODUCTS)
    .aggregate([
      { $match: match },
      {
        $facet: {
          total: [{ $count: "count" }],
          rows: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: (page - 1) * PRODUCT_PAGE_SIZE },
            { $limit: PRODUCT_PAGE_SIZE },
            {
              $project: {
                _id: 0,
                id: { $toString: "$_id" },
                name: 1,
                slug: 1,
                category: 1,
                price: 1,
                compareAtPrice: 1,
                isActive: 1,
                isBestseller: 1,
                isNewArrival: { $ifNull: ["$isNewArrival", false] },
                image: { $first: "$images" },
                totalStock: { $sum: "$variants.stock" },
                lowStock: {
                  $size: {
                    $filter: { input: "$variants", cond: { $lte: ["$$this.stock", LOW_STOCK_LIMIT] } },
                  },
                },
                soldOut: {
                  $size: { $filter: { input: "$variants", cond: { $eq: ["$$this.stock", 0] } } },
                },
                variantCount: { $size: "$variants" },
              },
            },
          ],
        },
      },
    ])
    .toArray();

  const total = result.total[0]?.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PRODUCT_PAGE_SIZE));
  const products = result.rows.map((row) => ({ ...row, image: imageUrl(row.image) }));
  return { products, total, page: Math.min(page, pages), pages };
}

// --- One product ---

// The product as the form needs it, plus how many orders contain it
export async function getAdminProduct(id) {
  if (!isObjectIdString(id)) return null;
  const db = await getDb();
  const _id = new ObjectId(id);
  const [p, orderCount] = await Promise.all([
    db.collection(PRODUCTS).findOne({ _id }),
    db.collection(ORDERS).countDocuments({ "items.productId": _id }),
  ]);
  if (!p) return null;

  return {
    id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    images: p.images.map(toImage).filter(Boolean),
    colors: p.colors,
    sizes: p.sizes,
    variants: p.variants.map(({ size, color, stock }) => ({ size, color, stock })),
    isBestseller: p.isBestseller,
    isNewArrival: p.isNewArrival ?? false,
    isActive: p.isActive,
    updatedAt: p.updatedAt.toISOString(),
    orderCount,
  };
}

// --- Save ---

function toInt(value) {
  if (value === "" || value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : NaN;
}

// Turns what the form sent into a product document. Only known fields are
// read; variants are built from the colors x sizes grid, empty cells = 0.
function buildProduct(input) {
  const fieldErrors = {};
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

  const name = text(input?.name, 120);
  const slug = slugify(text(input?.slug, 120) || name);

  // Uploaded ({ url, publicId }) or older plain URLs; stored as { url, publicId }
  const seen = new Set();
  const images = (Array.isArray(input?.images) ? input.images : [])
    .slice(0, MAX_IMAGES + 1)
    .map(toImage)
    .filter((img) => img && !seen.has(img.url) && seen.add(img.url));
  if (images.length > MAX_IMAGES) fieldErrors.images = `Use ${MAX_IMAGES} images or fewer.`;
  if (images.some((img) => !checkImage(img, "products"))) {
    fieldErrors.images = "One of the images can't be used. Remove it and upload it again.";
  }

  const colors = (Array.isArray(input?.colors) ? input.colors : []).slice(0, MAX_COLORS + 1).map((c) => ({
    name: text(c?.name, 30),
    hex: typeof c?.hex === "string" && HEX.test(c.hex) ? c.hex.toLowerCase() : "",
  }));
  if (colors.length > MAX_COLORS) fieldErrors.colors = `Use ${MAX_COLORS} colors or fewer.`;
  const names = colors.map((c) => c.name.toLowerCase());
  if (names.some((n, i) => n && names.indexOf(n) !== i)) fieldErrors.colors = "Each color needs a different name.";
  if (colors.some((c) => !c.name)) fieldErrors.colors = "Give every color a name.";

  // Keep the store's size order (S, M, L ...)
  const chosen = Array.isArray(input?.sizes) ? input.sizes : [];
  const sizes = SIZES.filter((size) => chosen.includes(size));

  const stock = input?.stock && typeof input.stock === "object" ? input.stock : {};
  const variants = [];
  for (const color of colors) {
    for (const size of sizes) {
      const value = toInt(stock[`${color.name}|${size}`]);
      const qty = value === null ? 0 : value;
      if (!Number.isInteger(qty) || qty < 0 || qty > MAX_STOCK) {
        fieldErrors.stock = `Stock must be a whole number from 0 to ${MAX_STOCK} (${color.name} / ${size}).`;
      }
      variants.push({ size, color: color.name, stock: qty });
    }
  }

  const price = toInt(input?.price);
  const compareAtPrice = toInt(input?.compareAtPrice);
  const tooHigh = `Use ${MAX_PRICE.toLocaleString("en-US")} taka or less.`;
  if (price > MAX_PRICE) fieldErrors.price = tooHigh;
  if (compareAtPrice > MAX_PRICE) fieldErrors.compareAtPrice = tooHigh;

  const product = {
    name,
    slug,
    description: text(input?.description, 3000),
    category: input?.category,
    price,
    images,
    colors,
    sizes,
    variants,
    isBestseller: input?.isBestseller === true,
    isNewArrival: input?.isNewArrival === true,
    isActive: input?.isActive === true,
  };
  if (compareAtPrice !== null) product.compareAtPrice = compareAtPrice;

  return { product, fieldErrors };
}

// Creates (no id) or updates a product. Returns { id, slug, oldSlug }.
// `updatedAt` is the time the admin opened the form: if the product changed
// since (another admin, or an order lowered the stock), nothing is saved,
// so stock numbers are never overwritten with old ones.
export async function saveProduct({ id, input, updatedAt }) {
  if (id !== undefined && !isObjectIdString(id)) throw new ProductError("Product not found.", { code: "NOT_FOUND" });

  const { product, fieldErrors } = buildProduct(input);
  const now = new Date();
  const modelErrors = productErrorFields(validateProduct({ ...product, createdAt: now, updatedAt: now }));
  const errors = { ...modelErrors, ...fieldErrors };
  if (Object.keys(errors).length > 0) {
    throw new ProductError("Please fix the highlighted fields.", { fieldErrors: errors, code: "INVALID" });
  }

  const db = await getDb();
  const products = db.collection(PRODUCTS);

  const taken = await products.findOne(
    { slug: product.slug, ...(id ? { _id: { $ne: new ObjectId(id) } } : {}) },
    { projection: { _id: 1 } }
  );
  if (taken) {
    throw new ProductError("Please fix the highlighted fields.", {
      fieldErrors: { slug: "Another product already uses this slug." },
      code: "INVALID",
    });
  }

  try {
    if (!id) {
      const { insertedId } = await products.insertOne({ ...product, createdAt: now, updatedAt: now });
      return { id: insertedId.toString(), slug: product.slug, oldSlug: null };
    }

    const before = await products.findOne({ _id: new ObjectId(id) }, { projection: { slug: 1, updatedAt: 1, images: 1 } });
    if (!before) throw new ProductError("Product not found.", { code: "NOT_FOUND" });

    const unset = product.compareAtPrice === undefined ? { $unset: { compareAtPrice: "" } } : {};
    const result = await products.updateOne(
      { _id: before._id, updatedAt: parseVersion(updatedAt) },
      { $set: { ...product, updatedAt: now }, ...unset }
    );
    if (result.matchedCount === 0) {
      throw new ProductError(
        "This product changed after you opened it (maybe an order lowered the stock). Reload the page and make your changes again.",
        { code: "CONFLICT" }
      );
    }
    // Images taken out of this product are deleted from Cloudinary (if nothing else uses them)
    const kept = new Set(product.images.map((img) => img.publicId));
    await deleteUnusedImages(before.images.map((img) => toImage(img)?.publicId).filter((pid) => pid && !kept.has(pid)));

    return { id, slug: product.slug, oldSlug: before.slug };
  } catch (error) {
    if (error?.code === 11000) {
      throw new ProductError("Please fix the highlighted fields.", {
        fieldErrors: { slug: "Another product already uses this slug." },
        code: "INVALID",
      });
    }
    throw error;
  }
}

// --- Delete ---

// Products that are in any order are hidden instead of deleted, so old orders
// keep pointing at a real product. Returns { deleted } or { hidden, orderCount }.
export async function deleteOrHideProduct(id) {
  if (!isObjectIdString(id)) throw new ProductError("Product not found.", { code: "NOT_FOUND" });
  const db = await getDb();
  const _id = new ObjectId(id);

  const product = await db.collection(PRODUCTS).findOne({ _id }, { projection: { slug: 1, images: 1 } });
  if (!product) throw new ProductError("Product not found.", { code: "NOT_FOUND" });

  const orderCount = await db.collection(ORDERS).countDocuments({ "items.productId": _id });
  if (orderCount > 0) {
    await db.collection(PRODUCTS).updateOne({ _id }, { $set: { isActive: false, updatedAt: new Date() } });
    return { hidden: true, orderCount, slug: product.slug };
  }

  await db.collection(PRODUCTS).deleteOne({ _id });
  // Take it out of any collection too (collections themselves stay)
  await db.collection(COLLECTIONS).updateMany({ productIds: _id }, { $pull: { productIds: _id }, $set: { updatedAt: new Date() } });
  // Its uploaded images go too. Hidden products keep theirs (old orders show them).
  await deleteUnusedImages(product.images.map((img) => toImage(img)?.publicId));
  return { deleted: true, slug: product.slug };
}
