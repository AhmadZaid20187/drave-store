// Homepage settings, stored in the siteSettings collection as one document:
//
// { _id: "homepage",
//   sections: [                         display order; hero is always first
//     { key: "hero", isActive: true },
//     { key: "newArrivals", isActive: true, label: "Just Dropped", title: "New Arrivals", limit: 8 },
//     { key: "benefits", isActive: true, items: [{ title, text }, x4] },
//     ...
//   ],
//   updatedAt: Date, updatedBy: { id, name } }
//
// Until an admin saves once, DEFAULT_HOMEPAGE_SECTIONS is used. Sections added
// to the code later appear automatically (with their defaults) in old documents.
// Hero slides themselves live in their own document (see site-settings.js).

export const HOMEPAGE_ID = "homepage";

export const HOMEPAGE_LIMITS = { label: 30, title: 40, benefitTitle: 24, benefitText: 48, marqueeItem: 40 };
export const PRODUCT_ROW_LIMITS = [4, 8, 12];
export const COLLECTION_LIMITS_HOME = [1, 2, 3];
export const MAX_MARQUEE_ITEMS = 6;
export const BENEFIT_COUNT = 4;

// Every section the homepage knows, in the default order.
// fields: which settings the admin can edit for it.
export const HOMEPAGE_SECTIONS = [
  {
    key: "hero",
    name: "Hero",
    description: "Full-screen slider at the top. Always first.",
    fields: [],
    defaults: {},
  },
  {
    key: "benefits",
    name: "Benefits",
    description: "Four short promises under the hero (delivery, returns, payment, fabric).",
    fields: ["items"],
    defaults: {
      items: [
        { title: "Free Delivery", text: "On orders above ৳5,000" },
        { title: "Easy Returns", text: "Simple exchanges and returns" },
        { title: "Cash on Delivery", text: "Pay when it arrives" },
        { title: "Quality Fabric", text: "Heavyweight cotton, built to last" },
      ],
    },
  },
  {
    key: "newArrivals",
    name: "New Arrivals",
    description: "Products ticked “New arrival”, newest first.",
    fields: ["label", "title", "limit"],
    defaults: { label: "Just Dropped", title: "New Arrivals", limit: 8 },
  },
  {
    key: "bestsellers",
    name: "Bestsellers",
    description: "Products ticked “Bestseller”.",
    fields: ["label", "title", "limit"],
    defaults: { label: "The Selection", title: "Bestsellers", limit: 8 },
  },
  {
    key: "collections",
    name: "Collections",
    description: "Collections ticked “Feature on the homepage”, by position.",
    fields: ["label", "title", "limit"],
    defaults: { label: "Curated", title: "Collections", limit: 3 },
  },
  {
    key: "marquee",
    name: "Promo strip",
    description: "Moving strip of short promo lines.",
    fields: ["marquee"],
    defaults: { items: ["Free shipping above ৳5,000", "Cash on delivery", "New drop live", "Built different"] },
  },
  {
    key: "promoBanners",
    name: "Promo banners",
    description: "Two dark photo banners linking to Jackets and Hoodies.",
    fields: [],
    defaults: {},
  },
];

export const SECTION_BY_KEY = Object.fromEntries(HOMEPAGE_SECTIONS.map((s) => [s.key, s]));

export const DEFAULT_HOMEPAGE_SECTIONS = HOMEPAGE_SECTIONS.map(({ key, defaults }) => ({
  key,
  isActive: true,
  ...structuredClone(defaults),
}));

// Any stored list -> a full, ordered list: unknown keys dropped, duplicates
// dropped, missing sections added at the end with defaults, hero moved first,
// and missing settings filled from the defaults.
export function normalizeSections(stored) {
  const seen = new Set();
  const list = [];
  for (const section of Array.isArray(stored) ? stored : []) {
    const def = SECTION_BY_KEY[section?.key];
    if (!def || seen.has(section.key)) continue;
    seen.add(section.key);
    list.push({ ...structuredClone(def.defaults), ...section, key: def.key, isActive: section.isActive !== false });
  }
  for (const def of DEFAULT_HOMEPAGE_SECTIONS) {
    if (!seen.has(def.key)) list.push(structuredClone(def));
  }
  const heroIndex = list.findIndex((s) => s.key === "hero");
  if (heroIndex > 0) list.unshift(...list.splice(heroIndex, 1));
  return list;
}

const isText = (value, max, required = true) =>
  typeof value === "string" && value.length <= max && (!required || value.trim().length > 0);

// Errors per section field, e.g. { "newArrivals.title": "..." }. Empty = valid.
export function validateHomepageSections(sections) {
  const errors = {};
  if (!Array.isArray(sections) || sections.length !== HOMEPAGE_SECTIONS.length) {
    errors.form = "The section list is incomplete. Reload the page.";
    return errors;
  }
  if (sections[0]?.key !== "hero") errors.form = "The hero must stay first.";

  for (const section of sections) {
    const def = SECTION_BY_KEY[section.key];
    if (!def) {
      errors.form = "Unknown section. Reload the page.";
      continue;
    }
    if (typeof section.isActive !== "boolean") errors[`${section.key}.isActive`] = "Choose on or off.";
    const k = section.key;

    if (def.fields.includes("label") && !isText(section.label, HOMEPAGE_LIMITS.label, false)) {
      errors[`${k}.label`] = `Keep the small label under ${HOMEPAGE_LIMITS.label} characters.`;
    }
    if (def.fields.includes("title") && !isText(section.title, HOMEPAGE_LIMITS.title)) {
      errors[`${k}.title`] = `A title is required, up to ${HOMEPAGE_LIMITS.title} characters.`;
    }
    if (def.fields.includes("limit")) {
      const options = k === "collections" ? COLLECTION_LIMITS_HOME : PRODUCT_ROW_LIMITS;
      if (!options.includes(section.limit)) errors[`${k}.limit`] = `Choose ${options.join(", ")}.`;
    }
    if (def.fields.includes("items")) {
      const items = Array.isArray(section.items) ? section.items : [];
      if (items.length !== BENEFIT_COUNT) errors[`${k}.items`] = `Use exactly ${BENEFIT_COUNT} benefits.`;
      items.forEach((item, i) => {
        if (!isText(item?.title, HOMEPAGE_LIMITS.benefitTitle)) {
          errors[`${k}.items.${i}.title`] = `Required, up to ${HOMEPAGE_LIMITS.benefitTitle} characters.`;
        }
        if (!isText(item?.text, HOMEPAGE_LIMITS.benefitText)) {
          errors[`${k}.items.${i}.text`] = `Required, up to ${HOMEPAGE_LIMITS.benefitText} characters.`;
        }
      });
    }
    if (def.fields.includes("marquee")) {
      const items = Array.isArray(section.items) ? section.items : [];
      if (items.length === 0 || items.length > MAX_MARQUEE_ITEMS) {
        errors[`${k}.items`] = `Use 1 to ${MAX_MARQUEE_ITEMS} lines.`;
      } else if (!items.every((line) => isText(line, HOMEPAGE_LIMITS.marqueeItem))) {
        errors[`${k}.items`] = `Each line is required, up to ${HOMEPAGE_LIMITS.marqueeItem} characters.`;
      }
    }
  }
  return errors;
}
