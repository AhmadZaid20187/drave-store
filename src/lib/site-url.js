// The site's public URL, used for auth (Better Auth baseURL and links in
// emails), metadataBase, the sitemap and robots.txt. One place, so localhost
// and the live site behave the same way. Nothing else should hardcode a URL.
//
// Order:
//   1. BETTER_AUTH_URL (set it on every environment), unless it points at
//      localhost while running on Vercel (a value copied from .env.local by
//      mistake): then it is ignored, so the live site can't break that way
//   2. Vercel's production URL (VERCEL_PROJECT_PRODUCTION_URL, set by Vercel;
//      your custom domain once one is added)
//   3. http://localhost:3000, only when nothing else is set (local development)
// Always without a trailing slash.

const LOCAL_URL = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?(\/|$)/i;

function clean(url) {
  return url.trim().replace(/\/+$/, "");
}

function fromHost(host) {
  return host ? `https://${clean(host)}` : "";
}

function configuredUrl() {
  const url = process.env.BETTER_AUTH_URL ? clean(process.env.BETTER_AUTH_URL) : "";
  if (url && process.env.VERCEL && LOCAL_URL.test(url)) return ""; // localhost on Vercel: ignore
  return url;
}

export function getSiteUrl() {
  return configuredUrl() || fromHost(process.env.VERCEL_PROJECT_PRODUCTION_URL) || "http://localhost:3000";
}

// Origins allowed to call the auth API (sign in, sign up, reset password):
// - the site URL, and Vercel's production URL (they can differ, e.g. the
//   .vercel.app address and a custom domain)
// - on preview deployments, that preview's URLs
// - in development only, localhost:3000 (so a live BETTER_AUTH_URL in
//   .env.local doesn't block local sign-in)
export function getTrustedOrigins() {
  const origins = new Set([getSiteUrl()]);
  for (const host of [
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
  ]) {
    if (host) origins.add(fromHost(host));
  }
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
  }
  return [...origins];
}
