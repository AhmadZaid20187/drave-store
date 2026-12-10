import { CATEGORIES, SIZES } from "../lib/constants.js";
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
//   images: ["/images/products/a.jpg"],    paths or http(s) URLs
//   colors: [{ name: "Black", hex: "#0a0a0a" }],
//   sizes: ["S", "M", "L"],
//   variants: [{ size: "M", color: "Black", stock: 10 }],  one per size + color
//   isBestseller: true,
//   isActive: true,                        hidden from the store when false
//   createdAt: Date,
//   updatedAt: Date,
// }

export const PRODUCTS = "products";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

function isImageUrl(value) {
  return (
    isNonEmptyString(value) &&
    (value.startsWith("/") || /^https?:\/\//.test(value))
  );
}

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
  } else if (!product.images.every(isImageUrl)) {
    errors.push("each image must be a /path or an http(s) URL");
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
  if (typeof product.isActive !== "boolean") {
    errors.push("isActive must be true or false");
  }

  checkTimestamps(product, errors);

  return errors;
}

export async function createProductIndexes(db) {
  await db.collection(PRODUCTS).createIndexes([
    { key: { slug: 1 }, name: "slug_unique", unique: true },
    { key: { isActive: 1, category: 1, createdAt: -1 }, name: "active_category" },
    { key: { isActive: 1, isBestseller: 1 }, name: "active_bestseller" },
  ]);
}
