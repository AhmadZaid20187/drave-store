import { isAllowedImageUrl } from "../lib/image-hosts.js";

// siteSettings collection: one document per editable part of the site.
//
// { _id: "hero",
//   slides: [{ image: "/assets/hero/hero-1.jpg", label: "New Collection",
//              title: ["Built Different.", "Worn Proud."], text: "..." }],
//   updatedAt: Date, updatedBy: { id, name } }
//
// The homepage uses DEFAULT_HERO_SLIDES until an admin saves the hero once.

export const SITE_SETTINGS = "siteSettings";
export const HERO_ID = "hero";
export const MAX_HERO_SLIDES = 6;

export const HERO_LIMITS = { label: 30, titleLine: 40, text: 140 };

export const DEFAULT_HERO_SLIDES = [
  {
    image: "/assets/hero/hero-1.jpg",
    label: "New Collection",
    title: ["Built Different.", "Worn Proud."],
    text: "Premium fabrics. Timeless design. Made to define who you are.",
  },
  {
    image: "/assets/hero/hero-2.jpg",
    label: "The Essentials",
    title: ["Designed to Last.", "Made for Life."],
    text: "Heavyweight cotton and French terry, built for everyday wear.",
  },
  {
    image: "/assets/hero/hero-3.jpg",
    label: "DRAVE Black",
    title: ["Less. But Better.", "Absolute Presence."],
    text: "Monochrome precision. Zero excess, maximum statement.",
  },
  {
    image: "/assets/hero/hero-4.jpg",
    label: "Limited Drop",
    title: ["Made for the Few.", "Never Restocked."],
    text: "Small-batch pieces, available while they last.",
  },
];

// Errors per slide and field, e.g. { "1.image": "...", "form": "..." }.
// An empty object means the slides are valid.
export function validateHeroSlides(slides) {
  const errors = {};

  if (!Array.isArray(slides) || slides.length === 0) {
    errors.form = "Add at least one slide.";
    return errors;
  }
  if (slides.length > MAX_HERO_SLIDES) {
    errors.form = `Use ${MAX_HERO_SLIDES} slides or fewer.`;
  }

  slides.forEach((slide, i) => {
    if (!isAllowedImageUrl(slide?.image)) {
      errors[`${i}.image`] = "Use a /assets/... or /images/... path, or an https link from an allowed image host.";
    }
    if (typeof slide?.label !== "string" || slide.label.length > HERO_LIMITS.label) {
      errors[`${i}.label`] = `Keep the label under ${HERO_LIMITS.label} characters.`;
    }
    const title = Array.isArray(slide?.title) ? slide.title : [];
    if (!title[0]) errors[`${i}.title`] = "The first headline line is required.";
    if (title.length > 2 || title.some((line) => typeof line !== "string" || line.length > HERO_LIMITS.titleLine)) {
      errors[`${i}.title`] = `Use one or two headline lines, each under ${HERO_LIMITS.titleLine} characters.`;
    }
    if (typeof slide?.text !== "string" || slide.text.length > HERO_LIMITS.text) {
      errors[`${i}.text`] = `Keep the text under ${HERO_LIMITS.text} characters.`;
    }
  });

  return errors;
}
