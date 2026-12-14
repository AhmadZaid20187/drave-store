// The site's public URL, used for auth links, metadataBase, the sitemap and
// robots.txt. One place, so localhost and the live site behave the same way.
//
// Order: BETTER_AUTH_URL (set it on every environment), then Vercel's own
// production URL, then http://localhost:3000. Always without a trailing slash.

function clean(url) {
  return url.trim().replace(/\/+$/, "");
}

export function getSiteUrl() {
  if (process.env.BETTER_AUTH_URL) return clean(process.env.BETTER_AUTH_URL);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${clean(process.env.VERCEL_PROJECT_PRODUCTION_URL)}`;
  return "http://localhost:3000";
}

// Origins allowed to call the auth API (sign in, sign up, reset password).
// The site URL always; Vercel preview URLs on previews; localhost in development
// (so a live BETTER_AUTH_URL in .env.local doesn't break local sign-in).
export function getTrustedOrigins() {
  const origins = new Set([getSiteUrl()]);
  if (process.env.VERCEL_URL) origins.add(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_BRANCH_URL) origins.add(`https://${process.env.VERCEL_BRANCH_URL}`);
  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://127.0.0.1:3000");
  }
  return [...origins];
}
