import { getSitemapProducts } from "@/lib/products";
import { getSiteUrl } from "@/lib/site-url";

// /sitemap.xml: the public pages search engines should find: homepage, shop
// and every active product. Category filters (/shop?category=) are left out,
// because /shop is their canonical URL. Account, checkout,
// admin and auth pages are left out (and blocked in robots.js).
// Uses the cached product reads, so it refreshes with the "products" tag.

export default async function sitemap() {
  const site = getSiteUrl();
  const products = await getSitemapProducts();

  return [
    { url: `${site}/`, changeFrequency: "daily", priority: 1 },
    { url: `${site}/shop`, changeFrequency: "daily", priority: 0.9 },
    ...products.map((product) => ({
      url: `${site}/products/${product.slug}`,
      ...(product.updatedAt ? { lastModified: product.updatedAt } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    })),
  ];
}
