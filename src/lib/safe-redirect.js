// Turns a ?redirect= value into a safe path on this site, or the fallback.
// Only "/..." paths pass, so a link like /signin?redirect=https://evil.com
// can't send people to another site after they sign in.
// Used by the sign-in/up forms (browser) and src/lib/session.js (server).

const AUTH_PAGES = ["/signin", "/signup"];

export function safeRedirectPath(value, fallback = "/") {
  if (typeof value !== "string" || value === "") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return fallback;
  }
  // Don't send people back to the sign-in pages themselves
  const path = value.split(/[?#]/)[0];
  if (AUTH_PAGES.includes(path)) return fallback;
  return value;
}
