import { CATEGORIES, SIZES } from "../lib/constants.js";
import { checkImage } from "../lib/images.js";
import {
  checkTimestamps,
  isNonEmptyString,
  isNonNegativeInt,
  isPositiveInt,
} from "./shared.js";

// products collection
//
// {
//   name: "Signature Oversize Tee",
//   slug: "signature-oversize-tee",        unique, used in the URL
//   description: "...",
//   price: 2290,                           BDT, whole taka
//   compareAtPrice: 2790,                  optional, old price shown crossed out
//   category: "t-shirts",                  one of CATEGORIES
//   images: [{ url, publicId }],           first one is the main image. Uploaded:
//                                          publicId "drave/products/..."; older
//                                          plain URLs/paths: publicId null, or a
//                                          plain string in old documents (still valid)
//   colors: [{ name: "Black", hex: "#0a0a0a" }],
//   sizes: ["S", "M", "L"],
//   variants: [{ size: "M", color: "Black", stock: 10 }],  one per size + color
//   isBestseller: true,                    shown in Bestsellers on the homepage
//   isNewArrival: true,                    shown in New Arrivals on the homepage
//   isActive: true,                        hidden from the store when false
//   createdAt: Date,
//   updatedAt: Date,
// }

export const PRODUCTS = "products";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;


// Returns a list of error messages. An empty list means the product is valid.
export function validateProduct(product) {
  const errors = [];

  if (!product || typeof product !== "object") {
    return ["Product must be an object"];
  }

  if (!isNonEmptyString(product.name)) errors.push("name is required");

  if (!isNonEmptyString(product.slug) || !SLUG_PATTERN.test(product.slug)) {
    errors.push("slug must be lowercase letters, numbers and dashes");
  }

  if (!isNonEmptyString(product.description)) {
    errors.push("description is required");
  }

  if (!isPositiveInt(product.price)) {
    errors.push("price must be a whole number of taka above 0");
  }

  if (product.compareAtPrice !== undefined && product.compareAtPrice !== null) {
    if (!isPositiveInt(product.compareAtPrice)) {
      errors.push("compareAtPrice must be a whole number of taka above 0");
    } else if (product.compareAtPrice <= product.price) {
      errors.push("compareAtPrice must be higher than price");
    }
  }

  if (!CATEGORIES.includes(product.category)) {
    errors.push(`category must be one of: ${CATEGORIES.join(", ")}`);
  }

  if (!Array.isArray(product.images) || product.images.length === 0) {
    errors.push("add at least one image");
  } else if (!product.images.every((img) => checkImage(img, "products"))) {
    errors.push("each image must be an upload in drave/products, a /path or an allowed https URL");
  }

  const colorNames = [];
  if (!Array.isArray(product.colors) || product.colors.length === 0) {
    errors.push("add at least one color");
  } else {
    product.colors.forEach((color, i) => {
      if (!isNonEmptyString(color?.name)) errors.push(`colors[${i}].name is required`);
      if (!HEX_PATTERN.test(color?.hex ?? "")) {
        errors.push(`colors[${i}].hex must look like #0a0a0a`);
      }
      colorNames.push(color?.name);
    });
  }

  if (!Array.isArray(product.sizes) || product.sizes.length === 0) {
    errors.push("add at least one size");
  } else if (!product.sizes.every((size) => SIZES.includes(size))) {
    errors.push(`sizes must be from: ${SIZES.join(", ")}`);
  }

  if (!Array.isArray(product.variants) || product.variants.length === 0) {
    errors.push("add at least one variant");
  } else {
    const seen = new Set();

    product.variants.forEach((variant, i) => {
      if (!product.sizes?.includes(variant?.size)) {
        errors.push(`variants[${i}].size is not in sizes`);
      }
      if (!colorNames.includes(variant?.color)) {
        errors.push(`variants[${i}].color is not in colors`);
      }
      if (!isNonNegativeInt(variant?.stock)) {
        errors.push(`variants[${i}].stock must be a whole number, 0 or more`);
      }

      const key = `${variant?.size}|${variant?.color}`;
      if (seen.has(key)) errors.push(`variants[${i}] repeats ${variant?.size} / ${variant?.color}`);
      seen.add(key);
    });
  }

  if (typeof product.isBestseller !== "boolean") {
    errors.push("isBestseller must be true or false");
  }
  if (typeof product.isNewArrival !== "boolean") {
    errors.push("isNewArrival must be true or false");
  }
  if (typeof product.isActive !== "boolean") {
    errors.push("isActive must be true or false");
  }

  checkTimestamps(product, errors);

  return errors;
}

// Groups validateProduct() messages by form field, so the admin form can
// show each one next to its field: { price: "Price must be ...", ... }
// Messages that fit no field go under "form".
const FIELD_RULES = [
  [/^name\b/, "name"],
  [/^slug\b/, "slug"],
  [/^description\b/, "description"],
  [/^compareAtPrice\b/, "compareAtPrice"],
  [/^price\b/, "price"],
  [/^category\b/, "category"],
  [/image/, "images"],
  [/^variants|variant/, "stock"],
  [/color/, "colors"],
  [/size/, "sizes"],
  [/^isBestseller\b/, "isBestseller"],
  [/^isNewArrival\b/, "isNewArrival"],
  [/^isActive\b/, "isActive"],
];

function readable(message) {
  const text = message
    .replace(/^compareAtPrice/, "Compare-at price")
    .replace(/^isBestseller/, "Bestseller")
    .replace(/^isNewArrival/, "New arrival")
    .replace(/^isActive/, "Visibility");
  return text.charAt(0).toUpperCase() + text.slice(1) + ".";
}

export function productErrorFields(errors) {
  const fields = {};
  for (const message of errors) {
    const field = FIELD_RULES.find(([pattern]) => pattern.test(message))?.[1] ?? "form";
    fields[field] ??= readable(message);
  }
  return fields;
}

export async function createProductIndexes(db) {
  await db.collection(PRODUCTS).createIndexes([
    { key: { slug: 1 }, name: "slug_unique", unique: true },
    { key: { isActive: 1, category: 1, createdAt: -1 }, name: "active_category" },
    { key: { isActive: 1, isBestseller: 1 }, name: "active_bestseller" },
    { key: { isActive: 1, isNewArrival: 1, createdAt: -1 }, name: "active_new_arrival" },
  ]);
}
