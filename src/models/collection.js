import { ObjectId } from "mongodb";
import { COLLECTION_LIMITS, MAX_COLLECTION_PRODUCTS } from "../lib/constants.js";
import { checkImage } from "../lib/images.js";
import { checkTimestamps, isNonEmptyString, isNonNegativeInt } from "./shared.js";

export { COLLECTION_LIMITS, MAX_COLLECTION_PRODUCTS };

// collections collection: hand-picked groups of products, shown on
// /collections, /collections/[slug] and (featured ones) on the homepage.
//
// {
//   name: "Essentials",
//   slug: "essentials",                  unique, used in the URL
//   description: "The foundation of ...",
//   bannerImage: { url, publicId },       uploaded: publicId "drave/collections/...";
//                                         a path or link: publicId null (or a plain
//                                         string in older documents, still valid)
//   productIds: [ObjectId, ...],          in display order; products are never
//                                         deleted with a collection
//   isActive: true,                       hidden from the store when false
//   isFeatured: false,                    shown on the homepage when true
//   sortOrder: 0,                         lower comes first
//   createdAt: Date,
//   updatedAt: Date,
// }

export const COLLECTIONS = "collections";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;


// Returns a list of error messages. An empty list means the collection is valid.
export function validateCollection(collection) {
  const errors = [];
  if (!collection || typeof collection !== "object") return ["Collection must be an object"];

  if (!isNonEmptyString(collection.name)) errors.push("name is required");
  else if (collection.name.length > COLLECTION_LIMITS.name) {
    errors.push(`name must be ${COLLECTION_LIMITS.name} characters or fewer`);
  }

  if (!isNonEmptyString(collection.slug) || !SLUG_PATTERN.test(collection.slug) || collection.slug.length > 80) {
    errors.push("slug must be lowercase letters, numbers and dashes");
  }

  if (!isNonEmptyString(collection.description)) errors.push("description is required");
  else if (collection.description.length > COLLECTION_LIMITS.description) {
    errors.push(`description must be ${COLLECTION_LIMITS.description} characters or fewer`);
  }

  if (!checkImage(collection.bannerImage, "collections")) errors.push("bannerImage is required (upload an image)");

  if (!Array.isArray(collection.productIds)) {
    errors.push("productIds must be a list");
  } else {
    if (collection.productIds.length > MAX_COLLECTION_PRODUCTS) {
      errors.push(`productIds can hold up to ${MAX_COLLECTION_PRODUCTS} products`);
    }
    if (collection.productIds.some((id) => !(id instanceof ObjectId))) {
      errors.push("productIds must be product ids");
    }
    const unique = new Set(collection.productIds.map(String));
    if (unique.size !== collection.productIds.length) errors.push("productIds lists a product twice");
  }

  if (typeof collection.isActive !== "boolean") errors.push("isActive must be true or false");
  if (typeof collection.isFeatured !== "boolean") errors.push("isFeatured must be true or false");
  if (!isNonNegativeInt(collection.sortOrder)) errors.push("sortOrder must be a whole number, 0 or more");

  checkTimestamps(collection, errors);
  return errors;
}

// Groups validateCollection() messages by form field: { name: "...", form: "..." }
const FIELD_RULES = [
  [/^name\b/, "name"],
  [/^slug\b/, "slug"],
  [/^description\b/, "description"],
  [/^bannerImage\b/, "bannerImage"],
  [/^productIds\b/, "products"],
  [/^isActive\b/, "isActive"],
  [/^isFeatured\b/, "isFeatured"],
  [/^sortOrder\b/, "sortOrder"],
];

function readable(message) {
  const text = message
    .replace(/^bannerImage/, "Banner image")
    .replace(/^productIds/, "Products")
    .replace(/^isActive/, "Visibility")
    .replace(/^isFeatured/, "Featured")
    .replace(/^sortOrder/, "Position");
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
}

export function collectionErrorFields(errors) {
  const fields = {};
  for (const message of errors) {
    const field = FIELD_RULES.find(([pattern]) => pattern.test(message))?.[1] ?? "form";
    fields[field] ??= readable(message);
  }
  return fields;
}

export async function createCollectionIndexes(db) {
  await db.collection(COLLECTIONS).createIndexes([
    { key: { slug: 1 }, name: "slug_unique", unique: true },
    { key: { isActive: 1, sortOrder: 1 }, name: "active_order" },
    { key: { isActive: 1, isFeatured: 1, sortOrder: 1 }, name: "active_featured_order" },
    { key: { productIds: 1 }, name: "by_product" },
  ]);
}
