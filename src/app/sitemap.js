import { getActiveCollectionSlugs } from "@/lib/collections";
import { getSitemapProducts } from "@/lib/products";
import { LEGAL_PAGES, SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";

// /sitemap.xml: the public pages search engines should find: homepage, shop,
// about, the legal and help pages, collections (list and each active one) and
// every active product.
// Category filters (/shop?category=) are left out, because /shop is their
// canonical URL. Account, checkout, admin and auth pages are left out (and
// blocked in robots.js). Uses the cached reads, so it refreshes with the
// "products" and "collections" tags.

export default async function sitemap() {
  const site = getSiteUrl();
  const [products, collections] = await Promise.all([getSitemapProducts(), getActiveCollectionSlugs()]);

  return [
    { url: `${site}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${site}/collections`, changeFrequency: "weekly", priority: 0.8 },
    ...collections.map((collection) => ({
      url: `${site}/collections/${collection.slug}`,
      ...(collection.updatedAt ? { lastModified: collection.updatedAt } : {}),
      changeFrequency: "weekly",
      priority: 0.7,
    })),
    ...products.map((product) => ({
      url: `${site}/products/${product.slug}`,
      ...(product.updatedAt ? { lastModified: product.updatedAt } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
    { url: `${site}/about`, changeFrequency: "monthly", priority: 0.5 },
    ...LEGAL_PAGES.map((page) => ({
      url: `${site}${page.href}`,
      lastModified: SITE.updated[page.key],
      changeFrequency: "monthly",
      priority: 0.3,
    })),
  ];
}
