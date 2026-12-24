import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getDb } from "@/lib/db";
import { parseVersion } from "@/lib/validate";
import {
  DEFAULT_HERO_SLIDES,
  HERO_ID,
  HERO_LIMITS,
  MAX_HERO_SLIDES,
  SITE_SETTINGS,
  validateHeroSlides,
} from "@/models/site-settings";

// Homepage hero slides. Saved by admins in /admin/homepage/hero, stored in the
// siteSettings collection. Until the first save the built-in defaults show.

function toSlides(doc) {
  return (doc?.slides ?? DEFAULT_HERO_SLIDES).map(({ image, label, title, text }) => ({
    image,
    label,
    title: [...title],
    text,
  }));
}

// For the homepage. Cached; saving in the admin calls updateTag("hero").
export async function getHeroSlides() {
  "use cache";
  cacheLife("days");
  cacheTag("hero");

  const db = await getDb();
  return toSlides(await db.collection(SITE_SETTINGS).findOne({ _id: HERO_ID }));
}

// For the admin form: fresh from the database, with who saved it last
export async function getHeroSettings() {
  const db = await getDb();
  const doc = await db.collection(SITE_SETTINGS).findOne({ _id: HERO_ID });
  return {
    slides: toSlides(doc),
    isDefault: !doc,
    updatedAt: doc?.updatedAt?.toISOString() ?? null,
    updatedBy: doc?.updatedBy?.name ?? null,
  };
}

export class HeroError extends Error {
  constructor(message, { fieldErrors = {}, code = "HERO_ERROR" } = {}) {
    super(message);
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

// Cleans what the form sent: only known fields, trimmed, empty 2nd line dropped
function cleanSlides(input) {
  const text = (value, max) => (typeof value === "string" ? value.trim().slice(0, max + 1) : "");
  return (Array.isArray(input) ? input : []).slice(0, MAX_HERO_SLIDES + 1).map((slide) => ({
    image: text(slide?.image, 500),
    label: text(slide?.label, HERO_LIMITS.label),
    title: (Array.isArray(slide?.title) ? slide.title : [])
      .slice(0, 2)
      .map((line) => text(line, HERO_LIMITS.titleLine))
      .filter((line, i) => i === 0 || line),
    text: text(slide?.text, HERO_LIMITS.text),
  }));
}

// Saves the slides. `updatedAt` is what the admin loaded (null = never saved);
// if someone saved in between, nothing is written.
export async function saveHeroSlides({ input, updatedAt, admin }) {
  const slides = cleanSlides(input);
  const errors = validateHeroSlides(slides);
  if (Object.keys(errors).length > 0) {
    throw new HeroError("Please fix the highlighted fields.", { fieldErrors: errors, code: "INVALID" });
  }

  const db = await getDb();
  const settings = db.collection(SITE_SETTINGS);
  const now = new Date();
  const doc = { slides, updatedAt: now, updatedBy: { id: admin.id, name: admin.name } };

  if (updatedAt) {
    const result = await settings.updateOne({ _id: HERO_ID, updatedAt: parseVersion(updatedAt) }, { $set: doc });
    if (result.matchedCount === 0) {
      throw new HeroError("Someone else saved the hero after you opened this page. Reload and try again.", {
        code: "CONFLICT",
      });
    }
    return;
  }

  try {
    await settings.insertOne({ _id: HERO_ID, ...doc });
  } catch (error) {
    if (error?.code === 11000) {
      throw new HeroError("Someone else saved the hero after you opened this page. Reload and try again.", {
        code: "CONFLICT",
      });
    }
    throw error;
  }
}
