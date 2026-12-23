// Where product and collection images may come from. Used by next.config.mjs
// (so next/image accepts them) and by the server checks in src/lib/images.js
// (so nobody can save an image the store can't show). Uploads go to
// Cloudinary (res.cloudinary.com, this site's own cloud only in next.config).

export const IMAGE_HOSTS = ["images.unsplash.com", "res.cloudinary.com"];

// Local files in /public
export const LOCAL_IMAGE_PREFIXES = ["/images/", "/assets/"];

// true for "/images/products/a.jpg" or "https://images.unsplash.com/..."
export function isAllowedImageUrl(value) {
  if (typeof value !== "string" || value.length > 500) return false;
  if (value.startsWith("/")) {
    return LOCAL_IMAGE_PREFIXES.some((prefix) => value.startsWith(prefix)) && !value.includes("..");
  }
  try {
    const url = new URL(value);
    return url.protocol === "https:" && IMAGE_HOSTS.includes(url.hostname);
  } catch {
    return false;
  }
}
