import { getSiteUrl } from "@/lib/site-url";

// /robots.txt: let search engines crawl the store, keep them out of private
// and technical areas, and point them to the sitemap.
// (These pages also send noindex or need a sign-in; robots.txt is the first hint.)

export default function robots() {
  const site = getSiteUrl();
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/checkout", "/api", "/cart", "/signin", "/signup", "/forgot-password", "/reset-password"],
    },
    sitemap: `${site}/sitemap.xml`,
  };
}
