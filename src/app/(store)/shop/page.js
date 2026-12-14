import { Suspense } from "react";
import Link from "next/link";
import ProductCard from "@/components/product/ProductCard";
import ShopFilters from "@/components/product/ShopFilters";
import Reveal from "@/components/ui/Reveal";
import { formatCategory } from "@/lib/format";
import { getShopCategories, getShopProducts, parseShopFilters } from "@/lib/products";
import { ShopSkeleton } from "./loading";

// /shop: product list with search, category filter and sort.
// Filters live in the URL (?q=&category=&sort=) so links can be shared and
// the back button works. The header is static; the filtered list reads the
// URL inside <Suspense> and streams in.

export const metadata = {
  title: "Shop",
  description: "Shop DRAVE streetwear: tees, hoodies, jackets, joggers and accessories.",
  // Filter and sort URLs (?q=, ?sort=) all point search engines to /shop
  alternates: { canonical: "/shop" },
};

export default function ShopPage({ searchParams }) {
  return (
    <div className="container-drave pb-24 pt-12 md:pt-16">
      <header className="mb-10 md:mb-14">
        <Reveal>
          <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">
            Shop
          </p>
          <h1 className="font-serif text-4xl font-medium text-ink md:text-6xl">
            The Collection
          </h1>
        </Reveal>
      </header>

      <Suspense fallback={<ShopSkeleton />}>
        <ShopResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ShopResults({ searchParams }) {
  // Next.js 16: searchParams is a Promise
  const filters = parseShopFilters(await searchParams);
  const [products, categories] = await Promise.all([
    getShopProducts(filters),
    getShopCategories(),
  ]);
  const hasFilters = Boolean(filters.q || filters.category);

  return (
    <>
      <ShopFilters
        categories={categories}
        q={filters.q}
        category={filters.category}
        sort={filters.sort}
      />

      <p className="mb-8 text-[11px] uppercase tracking-[0.2em] text-neutral-500" aria-live="polite">
        {products.length} {products.length === 1 ? "product" : "products"}
        {filters.category && ` in ${formatCategory(filters.category)}`}
        {filters.q && ` for “${filters.q}”`}
      </p>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {products.map((product, i) => (
            <Reveal key={product.id} delay={(i % 4) * 0.08}>
              <ProductCard product={product} index={i} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="border border-line bg-paper px-6 py-20 text-center">
          <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">
            No results
          </p>
          <h2 className="mb-6 font-serif text-3xl font-medium text-ink">
            Nothing matches yet
          </h2>
          <p className="mx-auto mb-8 max-w-sm text-sm text-neutral-500">
            Try a different search or category, or browse everything.
          </p>
          {hasFilters && (
            <Link
              href="/shop"
              className="inline-block bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-neutral-800"
            >
              Clear filters
            </Link>
          )}
        </div>
      )}
    </>
  );
}
