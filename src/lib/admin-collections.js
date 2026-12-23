import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { deleteUnusedImages } from "@/lib/image-cleanup";
import { checkImage, toImage } from "@/lib/images";
import { slugify } from "@/lib/slug";
import {
  COLLECTIONS,
  COLLECTION_LIMITS,
  MAX_COLLECTION_PRODUCTS,
  collectionErrorFields,
  validateCollection,
} from "@/models/collection";
import { PRODUCTS } from "@/models/product";

// Admin side of collections: list, read, product search, save, flags and
// delete. Server only. Every page and action that calls these must check
// requireAdmin()/getAdmin() first. Deleting a collection never touches products;
// its uploaded banner is deleted from Cloudinary.

export const PICKER_LIMIT = 12;
const MAX_SORT_ORDER = 9999;

export class CollectionError extends Error {
  constructor(message, { fieldErrors = {}, code = "COLLECTION_ERROR" } = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

const NOT_FOUND = () => new CollectionError("Collection not found.", { code: "NOT_FOUND" });

function isObjectIdString(id) {
  return typeof id === "string" && /^[a-f0-9]{24}$/i.test(id);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Small product row for the admin (picker and selected list)
function toPickerProduct(p) {
  return {
    id: p._id.toString(),
    name: p.name,
    slug: p.slug,
    price: p.price,
    image: toImage(p.images?.[0])?.url ?? null,
    isActive: p.isActive,
  };
}

const PICKER_FIELDS = { name: 1, slug: 1, price: 1, images: { $slice: 1 }, isActive: 1 };

// --- List ---

// Every collection, hidden ones included, with how many of its products are live
export async function getAdminCollections() {
  const db = await getDb();
  const rows = await db
    .collection(COLLECTIONS)
    .aggregate([
      { $sort: { sortOrder: 1, createdAt: -1, _id: 1 } },
      {
        $lookup: {
          from: PRODUCTS,
          let: { ids: "$productIds" },
          pipeline: [{ $match: { $expr: { $in: ["$_id", "$$ids"] }, isActive: true } }, { $count: "count" }],
          as: "active",
        },
      },
      {
        $project: {
          name: 1,
          slug: 1,
          bannerImage: 1,
          isActive: 1,
          isFeatured: 1,
          sortOrder: 1,
          updatedAt: 1,
          productCount: { $size: "$productIds" },
          activeCount: { $ifNull: [{ $first: "$active.count" }, 0] },
        },
      },
    ])
    .toArray();

  return rows.map((c) => ({
    id: c._id.toString(),
    name: c.name,
    slug: c.slug,
    bannerImage: toImage(c.bannerImage)?.url ?? null,
    isActive: c.isActive,
    isFeatured: c.isFeatured,
    sortOrder: c.sortOrder,
    productCount: c.productCount,
    activeCount: c.activeCount,
    updatedAt: c.updatedAt.toISOString(),
  }));
}

// --- Read one (edit page) ---

export async function getAdminCollection(id) {
  if (!isObjectIdString(id)) return null;
  const db = await getDb();
  const c = await db.collection(COLLECTIONS).findOne({ _id: new ObjectId(id) });
  if (!c) return null;

  const found = await db
    .collection(PRODUCTS)
    .find({ _id: { $in: c.productIds } }, { projection: PICKER_FIELDS })
    .toArray();
  const byId = new Map(found.map((p) => [p._id.toString(), p]));

  return {
    id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    bannerImage: toImage(c.bannerImage),
    isActive: c.isActive,
    isFeatured: c.isFeatured,
    sortOrder: c.sortOrder,
    // Deleted products drop out here; saving removes them for good
    products: c.productIds.map((pid) => byId.get(pid.toString())).filter(Boolean).map(toPickerProduct),
    updatedAt: c.updatedAt.toISOString(),
  };
}

// Next free position, so a new collection goes to the end of /collections
export async function getNextSortOrder() {
  const db = await getDb();
  const last = await db
    .collection(COLLECTIONS)
    .find({}, { projection: { sortOrder: 1 } })
    .sort({ sortOrder: -1 })
    .limit(1)
    .next();
  return Math.min((last?.sortOrder ?? -1) + 1, MAX_SORT_ORDER);
}

// --- Product picker ---

// Products whose name matches q (newest first; newest overall when q is empty).
// Hidden products are included and marked, so the admin can still add them.
export async function searchProductsForPicker(q) {
  const text = typeof q === "string" ? q.trim().slice(0, 60) : "";
  const db = await getDb();
  const rows = await db
    .collection(PRODUCTS)
    .find(text ? { name: { $regex: escapeRegex(text), $options: "i" } } : {}, { projection: PICKER_FIELDS })
    .sort({ createdAt: -1, _id: -1 })
    .limit(PICKER_LIMIT)
    .toArray();
  return rows.map(toPickerProduct);
}

// --- Save ---

function text(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max + 1) : "";
}

// Turns form input into a collection document (without timestamps)
function buildCollection(input) {
  const fieldErrors = {};
  const name = text(input?.name, COLLECTION_LIMITS.name);
  const slug = slugify(text(input?.slug, 100) || name);
  const description = text(input?.description, COLLECTION_LIMITS.description);
  // Uploaded ({ url, publicId }) or an older path/link; stored as { url, publicId }
  const bannerImage = toImage(input?.bannerImage);
  if (bannerImage && !checkImage(bannerImage, "collections")) {
    fieldErrors.bannerImage = "This image can't be used. Upload it again.";
  }

  const rawIds = Array.isArray(input?.productIds) ? input.productIds : [];
  if (rawIds.length > MAX_COLLECTION_PRODUCTS) {
    fieldErrors.products = `A collection can hold up to ${MAX_COLLECTION_PRODUCTS} products.`;
  }
  const productIds = [...new Set(rawIds.filter(isObjectIdString).map((id) => id.toLowerCase()))]
    .slice(0, MAX_COLLECTION_PRODUCTS)
    .map((id) => new ObjectId(id));

  const sortOrder = Number(input?.sortOrder);
  if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > MAX_SORT_ORDER) {
    fieldErrors.sortOrder = `Position must be a whole number from 0 to ${MAX_SORT_ORDER}.`;
  }

  return {
    collection: {
      name,
      slug,
      description,
      bannerImage,
      productIds,
      isActive: input?.isActive === true,
      isFeatured: input?.isFeatured === true,
      sortOrder: Number.isInteger(sortOrder) ? sortOrder : 0,
    },
    fieldErrors,
  };
}

const SLUG_TAKEN = () =>
  new CollectionError("Please fix the highlighted fields.", {
    fieldErrors: { slug: "Another collection already uses this slug." },
    code: "INVALID",
  });

export async function saveCollection({ id, input, updatedAt }) {
  if (id !== undefined && !isObjectIdString(id)) throw NOT_FOUND();

  const { collection, fieldErrors } = buildCollection(input);
  const now = new Date();
  const modelErrors = collectionErrorFields(validateCollection({ ...collection, createdAt: now, updatedAt: now }));
  const errors = { ...modelErrors, ...fieldErrors };
  if (Object.keys(errors).length > 0) {
    throw new CollectionError("Please fix the highlighted fields.", { fieldErrors: errors, code: "INVALID" });
  }

  const db = await getDb();
  const collections = db.collection(COLLECTIONS);

  // Only ids of products that still exist are kept
  const existing = await db
    .collection(PRODUCTS)
    .find({ _id: { $in: collection.productIds } }, { projection: { _id: 1 } })
    .toArray();
  const existingIds = new Set(existing.map((p) => p._id.toString()));
  collection.productIds = collection.productIds.filter((pid) => existingIds.has(pid.toString()));

  const taken = await collections.findOne(
    { slug: collection.slug, ...(id ? { _id: { $ne: new ObjectId(id) } } : {}) },
    { projection: { _id: 1 } }
  );
  if (taken) throw SLUG_TAKEN();

  try {
    if (!id) {
      const { insertedId } = await collections.insertOne({ ...collection, createdAt: now, updatedAt: now });
      return { id: insertedId.toString(), slug: collection.slug, oldSlug: null };
    }

    const before = await collections.findOne({ _id: new ObjectId(id) }, { projection: { slug: 1, bannerImage: 1 } });
    if (!before) throw NOT_FOUND();

    const result = await collections.updateOne(
      { _id: before._id, updatedAt: new Date(updatedAt) },
      { $set: { ...collection, updatedAt: now } }
    );
    if (result.matchedCount === 0) {
      throw new CollectionError(
        "This collection changed after you opened it (maybe in another tab). Reload the page and make your changes again.",
        { code: "CONFLICT" }
      );
    }
    // A replaced banner is deleted from Cloudinary (if nothing else uses it)
    const oldBanner = toImage(before.bannerImage)?.publicId;
    if (oldBanner && oldBanner !== collection.bannerImage?.publicId) await deleteUnusedImages([oldBanner]);

    return { id, slug: collection.slug, oldSlug: before.slug };
  } catch (error) {
    if (error?.code === 11000) throw SLUG_TAKEN();
    throw error;
  }
}

// --- Flags (list page toggles) ---

const FLAGS = ["isActive", "isFeatured"];

export async function setCollectionFlag(id, field, value) {
  if (!isObjectIdString(id)) throw NOT_FOUND();
  if (!FLAGS.includes(field) || typeof value !== "boolean") {
    throw new CollectionError("Unknown setting.", { code: "BAD_FLAG" });
  }

  const db = await getDb();
  const updated = await db
    .collection(COLLECTIONS)
    .findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { [field]: value, updatedAt: new Date() } },
      { projection: { slug: 1 }, returnDocument: "after" }
    );
  if (!updated) throw NOT_FOUND();
  return { slug: updated.slug };
}

// --- Delete ---

// Removes the collection only. Its products stay in the store as they are.
export async function deleteCollection(id) {
  if (!isObjectIdString(id)) throw NOT_FOUND();
  const db = await getDb();
  const deleted = await db
    .collection(COLLECTIONS)
    .findOneAndDelete({ _id: new ObjectId(id) }, { projection: { slug: 1, bannerImage: 1 } });
  if (!deleted) throw NOT_FOUND();
  await deleteUnusedImages([toImage(deleted.bannerImage)?.publicId]);
  return { slug: deleted.slug };
}
