// Seeds sample products and collections, and creates the indexes for every
// MongoDB collection.
// Runs from your machine only, so nobody can trigger it on the live site.
//
//   node --env-file=.env.local scripts/seed.js
//
// Safe to run more than once: products are matched by slug and updated,
// not duplicated. createdAt is kept for products that already exist.

import { getClient, getDb } from "../src/lib/db.js";
import { createOrderIndexes } from "../src/models/order.js";
import {
  PRODUCTS,
  createProductIndexes,
  validateProduct,
} from "../src/models/product.js";
import { createActivityLogIndexes } from "../src/models/activity-log.js";
import { COLLECTIONS, createCollectionIndexes, validateCollection } from "../src/models/collection.js";
import { createUserProfileIndexes } from "../src/models/user-profile.js";

const COLORS = {
  black: { name: "Black", hex: "#0a0a0a" },
  beige: { name: "Beige", hex: "#c8b99a" },
  offWhite: { name: "Off White", hex: "#f2efe8" },
  charcoal: { name: "Charcoal", hex: "#404040" },
  olive: { name: "Olive", hex: "#4a4f3a" },
};

// Photos in public/images/products. Only t-shirt photos exist so far,
// so other categories reuse them until real photos are added in the admin.
const IMAGES = {
  whiteTee: "/images/products/white-t-shirt.jpg",
  whiteHanger: "/images/products/white-tee-hanger.jpg",
  whiteModel: "/images/products/white-graphic-tee-model.jpg",
  brownTee: "/images/products/brown-t-shirt.jpg",
  redTee: "/images/products/red-t-shirt.jpg",
};

const DEFAULT_SIZES = ["S", "M", "L", "XL", "XXL"];
const GALLERY_SIZE = 4;

// Fills a product's gallery up to 4 photos with the other sample photos,
// keeping its own photos first (the first one is the card and share image).
function fillGallery(images) {
  const extras = Object.values(IMAGES).filter((src) => !images.includes(src));
  return [...images, ...extras].slice(0, Math.max(GALLERY_SIZE, images.length));
}

// Builds one variant per size + color (XXL starts with low stock)
// and gives every product a 4-photo gallery.
function makeProduct({ colors, images, sizes = DEFAULT_SIZES, ...fields }) {
  return {
    isBestseller: false,
    isNewArrival: false,
    isActive: true,
    ...fields,
    images: fillGallery(images),
    colors,
    sizes,
    variants: colors.flatMap((color) =>
      sizes.map((size) => ({
        size,
        color: color.name,
        stock: size === "XXL" ? 2 : 10,
      }))
    ),
  };
}

const SAMPLE_PRODUCTS = [
  makeProduct({
    name: "Signature Oversize Tee",
    slug: "signature-oversize-tee",
    description: "Premium 240 GSM cotton. Oversized fit. Soft feel. Built to last.",
    price: 2290,
    compareAtPrice: 2790,
    category: "t-shirts",
    images: [IMAGES.whiteHanger, IMAGES.whiteModel],
    colors: [COLORS.black, COLORS.beige, COLORS.offWhite],
    isBestseller: true,
  }),
  makeProduct({
    name: "Minimal Hoodie",
    slug: "minimal-hoodie",
    description: "A clean, heavyweight hoodie for everyday wear.",
    price: 3190,
    category: "hoodies",
    images: [IMAGES.brownTee],
    colors: [COLORS.black, COLORS.beige, COLORS.charcoal],
    isBestseller: true,
  }),
  makeProduct({
    name: "Utility Jacket",
    slug: "utility-jacket",
    description: "A structured jacket with a warm collar and practical pockets.",
    price: 4890,
    category: "jackets",
    images: [IMAGES.redTee],
    colors: [COLORS.black, COLORS.olive, COLORS.charcoal],
    isBestseller: true,
  }),
  makeProduct({
    name: "Premium Joggers",
    slug: "premium-joggers",
    description: "Soft joggers with a relaxed fit and cuffed ankles.",
    price: 2490,
    category: "joggers",
    images: [IMAGES.whiteTee],
    colors: [COLORS.black, COLORS.beige, COLORS.charcoal],
    isBestseller: true,
  }),
  makeProduct({
    name: "Structured Cargo Pant",
    slug: "structured-cargo-pant",
    isNewArrival: true,
    description: "Durable cargo pants with a sharp shape.",
    price: 3490,
    compareAtPrice: 3990,
    category: "joggers",
    images: [IMAGES.brownTee],
    colors: [COLORS.black, COLORS.olive],
  }),
  makeProduct({
    name: "Essential Longsleeve",
    slug: "essential-longsleeve",
    isNewArrival: true,
    description: "A simple cotton longsleeve that layers easily.",
    price: 1890,
    category: "t-shirts",
    images: [IMAGES.whiteModel],
    colors: [COLORS.black, COLORS.offWhite, COLORS.charcoal],
  }),
  makeProduct({
    name: "DRAVE Black Zip Hoodie",
    slug: "drave-black-zip-hoodie",
    isNewArrival: true,
    description: "An all-black zip hoodie with a heavyweight feel.",
    price: 3690,
    category: "hoodies",
    images: [IMAGES.redTee],
    colors: [COLORS.black],
  }),
  makeProduct({
    name: "DRAVE Cap",
    slug: "drave-cap",
    isNewArrival: true,
    description: "A six-panel cotton cap with an embroidered DRAVE logo.",
    price: 990,
    category: "accessories",
    images: [IMAGES.whiteTee],
    colors: [COLORS.black, COLORS.beige],
    sizes: ["One Size"],
  }),
];

// Sample collections: products are listed by slug and turned into ids below.
// Inserted only when missing, so re-running the seed never overwrites what an
// admin changed in /admin/collections.
const SAMPLE_COLLECTIONS = [
  {
    name: "Essentials",
    slug: "essentials",
    description:
      "The foundation of the DRAVE wardrobe. Heavyweight basics in black, white and stone, cut to be worn every day and built to last.",
    bannerImage: "/assets/hero/hero-2.jpg",
    productSlugs: ["signature-oversize-tee", "essential-longsleeve", "minimal-hoodie", "premium-joggers"],
    isFeatured: true,
    sortOrder: 0,
  },
  {
    name: "DRAVE Black",
    slug: "drave-black",
    description:
      "Monochrome, precise, nothing extra. Outerwear and layers in deep black for the colder months.",
    bannerImage: "/assets/hero/hero-5.jpg",
    productSlugs: ["drave-black-zip-hoodie", "utility-jacket", "structured-cargo-pant", "drave-cap"],
    isFeatured: true,
    sortOrder: 1,
  },
];

async function seedCollections(db, now) {
  const products = await db
    .collection(PRODUCTS)
    .find({}, { projection: { slug: 1 } })
    .toArray();
  const idBySlug = new Map(products.map((p) => [p.slug, p._id]));

  const docs = SAMPLE_COLLECTIONS.map(({ productSlugs, ...rest }) => ({
    ...rest,
    productIds: productSlugs.map((slug) => idBySlug.get(slug)).filter(Boolean),
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }));

  const problems = docs.flatMap((doc) => validateCollection(doc).map((error) => `${doc.slug}: ${error}`));
  if (problems.length > 0) throw new Error(`Invalid sample collections:\n- ${problems.join("\n- ")}`);

  const result = await db.collection(COLLECTIONS).bulkWrite(
    docs.map((doc) => ({
      updateOne: { filter: { slug: doc.slug }, update: { $setOnInsert: doc }, upsert: true },
    }))
  );
  console.log(`Collections: ${result.upsertedCount} added (existing ones left as they are)`);
}

let client; // kept so the connection can be closed at the end

async function seed() {
  const now = new Date();

  // Stop before writing anything if a sample product is invalid
  const problems = SAMPLE_PRODUCTS.flatMap((product) =>
    validateProduct({ ...product, createdAt: now, updatedAt: now }).map(
      (error) => `${product.slug}: ${error}`
    )
  );
  if (problems.length > 0) {
    throw new Error(`Invalid sample products:\n- ${problems.join("\n- ")}`);
  }

  client = await getClient();
  const db = await getDb();

  await createProductIndexes(db);
  await createOrderIndexes(db);
  await createUserProfileIndexes(db);
  await createActivityLogIndexes(db);
  await createCollectionIndexes(db);
  console.log("Indexes ready: products, orders, userProfiles, activityLog, collections");

  const result = await db.collection(PRODUCTS).bulkWrite(
    SAMPLE_PRODUCTS.map((product) => ({
      updateOne: {
        filter: { slug: product.slug },
        update: {
          $set: { ...product, updatedAt: now },
          $setOnInsert: { createdAt: now },
        },
        upsert: true,
      },
    }))
  );

  console.log(
    `Products: ${result.upsertedCount} added, ${result.modifiedCount} updated`
  );

  await seedCollections(db, now);
}

try {
  await seed();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await client?.close();
}
