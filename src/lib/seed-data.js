const COLORS = {
  black: { name: "Black", hex: "#0a0a0a" },
  beige: { name: "Beige", hex: "#c8b99a" },
  offWhite: { name: "Off White", hex: "#f2efe8" },
  charcoal: { name: "Charcoal", hex: "#404040" },
  olive: { name: "Olive", hex: "#4a4f3a" },
};

const SIZES = ["S", "M", "L", "XL", "XXL"];

function makeProduct({ name, slug, category, price, colors, description, ...flags }) {
  return {
    name,
    slug,
    category,
    price,
    description,
    images: [`/images/products/${slug}.jpg`],
    colors,
    variants: colors.flatMap((color) =>
      SIZES.map((size) => ({
        size,
        color: color.name,
        stock: size === "XXL" ? 2 : 10,
      }))
    ),
    ...flags,
  };
}

export const SAMPLE_PRODUCTS = [
  makeProduct({
    name: "Signature Oversize Tee",
    slug: "signature-oversize-tee",
    category: "t-shirts",
    price: 2290,
    colors: [COLORS.black, COLORS.beige, COLORS.offWhite],
    description: "Premium 240 GSM cotton. Oversized fit. Soft feel. Built to last.",
    isBestseller: true,
    isNewArrival: true,
  }),
  makeProduct({
    name: "Minimal Hoodie",
    slug: "minimal-hoodie",
    category: "hoodies",
    price: 3190,
    colors: [COLORS.black, COLORS.beige, COLORS.charcoal],
    description: "A clean, heavyweight hoodie for everyday wear.",
    isBestseller: true,
  }),
  makeProduct({
    name: "Utility Jacket",
    slug: "utility-jacket",
    category: "jackets",
    price: 4890,
    colors: [COLORS.black, COLORS.olive, COLORS.charcoal],
    description: "A structured jacket with a warm collar and practical pockets.",
    isBestseller: true,
    isNewArrival: true,
  }),
  makeProduct({
    name: "Premium Joggers",
    slug: "premium-joggers",
    category: "joggers",
    price: 2490,
    colors: [COLORS.black, COLORS.beige, COLORS.charcoal],
    description: "Soft joggers with a relaxed fit and cuffed ankles.",
    isBestseller: true,
  }),
  makeProduct({
    name: "Structured Cargo Pant",
    slug: "structured-cargo-pant",
    category: "joggers",
    price: 3490,
    colors: [COLORS.black, COLORS.olive],
    description: "Durable cargo pants with a sharp shape.",
    isNewArrival: true,
  }),
  makeProduct({
    name: "Essential Longsleeve",
    slug: "essential-longsleeve",
    category: "t-shirts",
    price: 1890,
    colors: [COLORS.black, COLORS.offWhite, COLORS.charcoal],
    description: "A simple cotton longsleeve that layers easily.",
  }),
  makeProduct({
    name: "DRAVE Black Zip Hoodie",
    slug: "drave-black-zip-hoodie",
    category: "hoodies",
    price: 3690,
    colors: [COLORS.black],
    description: "An all-black zip hoodie with a heavyweight feel.",
    isNewArrival: true,
  }),
  makeProduct({
    name: "Oversized Bomber Jacket",
    slug: "oversized-bomber-jacket",
    category: "jackets",
    price: 5490,
    colors: [COLORS.black, COLORS.beige],
    description: "A roomy bomber jacket for cooler days.",
  }),
];