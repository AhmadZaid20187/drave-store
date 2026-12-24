import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { parseVersion } from "@/lib/validate";
import {
  BENEFIT_COUNT,
  HOMEPAGE_ID,
  HOMEPAGE_LIMITS,
  MAX_MARQUEE_ITEMS,
  SECTION_BY_KEY,
  normalizeSections,
  validateHomepageSections,
} from "@/models/homepage";
import { SITE_SETTINGS } from "@/models/site-settings";

// Homepage sections (order, on/off, texts). Saved by admins in
// /admin/homepage, stored in siteSettings. Built-in defaults until the first save.

// For the store (homepage and the store layout). Cached; saving calls updateTag("homepage").
export async function getHomepageSections() {
  "use cache";
  cacheLife("days");
  cacheTag("homepage");

  const db = await getDb();
  const doc = await db.collection(SITE_SETTINGS).findOne({ _id: HOMEPAGE_ID });
  return normalizeSections(doc?.sections);
}

// Is the hero switched on? The navbar is see-through over it only then.
export async function isHomeHeroActive() {
  const sections = await getHomepageSections();
  return sections.find((s) => s.key === "hero")?.isActive !== false;
}

// For the admin page: fresh, with who saved it last
export async function getHomepageSettings() {
  const db = await getDb();
  const doc = await db.collection(SITE_SETTINGS).findOne({ _id: HOMEPAGE_ID });
  return {
    sections: normalizeSections(doc?.sections),
    isDefault: !doc,
    updatedAt: doc?.updatedAt?.toISOString() ?? null,
    updatedBy: doc?.updatedBy?.name ?? null,
  };
}

export class HomepageError extends Error {
  constructor(message, { fieldErrors = {}, code = "HOMEPAGE_ERROR" } = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max + 1) : "");

// Keeps only known keys and settings, trimmed, in the order sent
function cleanSections(input) {
  return (Array.isArray(input) ? input : []).slice(0, 20).map((section) => {
    const key = typeof section?.key === "string" ? section.key.slice(0, 40) : "";
    if (!Object.hasOwn(SECTION_BY_KEY, key)) return { key: "" }; // refused by the validation
    const def = SECTION_BY_KEY[key];
    const clean = { key: def.key, isActive: section.isActive === true };
    if (def.fields.includes("label")) clean.label = text(section.label, HOMEPAGE_LIMITS.label);
    if (def.fields.includes("title")) clean.title = text(section.title, HOMEPAGE_LIMITS.title);
    if (def.fields.includes("limit")) clean.limit = Number(section.limit);
    if (def.fields.includes("items")) {
      clean.items = (Array.isArray(section.items) ? section.items : []).slice(0, BENEFIT_COUNT + 1).map((item) => ({
        title: text(item?.title, HOMEPAGE_LIMITS.benefitTitle),
        text: text(item?.text, HOMEPAGE_LIMITS.benefitText),
      }));
    }
    if (def.fields.includes("marquee")) {
      clean.items = (Array.isArray(section.items) ? section.items : [])
        .slice(0, MAX_MARQUEE_ITEMS + 1)
        .map((line) => text(line, HOMEPAGE_LIMITS.marqueeItem))
        .filter(Boolean);
    }
    return clean;
  });
}

const CONFLICT = () =>
  new HomepageError("Someone else saved the homepage after you opened this page. Reload and try again.", {
    code: "CONFLICT",
  });

// Saves the sections. `updatedAt` is what the admin loaded (null = never saved).
export async function saveHomepageSections({ input, updatedAt, admin }) {
  const sections = cleanSections(input);
  const keys = new Set(sections.map((s) => s.key));
  const errors =
    keys.size !== sections.length
      ? { form: "A section is listed twice. Reload the page." }
      : validateHomepageSections(sections);
  if (Object.keys(errors).length > 0) {
    throw new HomepageError("Please fix the highlighted fields.", { fieldErrors: errors, code: "INVALID" });
  }

  const db = await getDb();
  const settings = db.collection(SITE_SETTINGS);
  const doc = { sections, updatedAt: new Date(), updatedBy: { id: admin.id, name: admin.name } };

  if (updatedAt) {
    const result = await settings.updateOne({ _id: HOMEPAGE_ID, updatedAt: parseVersion(updatedAt) }, { $set: doc });
    if (result.matchedCount === 0) throw CONFLICT();
    return;
  }
  try {
    await settings.insertOne({ _id: HOMEPAGE_ID, ...doc });
  } catch (error) {
    if (error?.code === 11000) throw CONFLICT();
    throw error;
  }
}
