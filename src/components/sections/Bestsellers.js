import Link from "next/link";
import { cacheLife, cacheTag } from "next/cache";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";
import { getDb } from "@/lib/db";
import { PRODUCTS } from "@/models/product";

// Bestsellers: homepage grid of active bestseller products.
// Server component: reads MongoDB directly with getDb(), no API call from the browser.

const LIMIT = 8;

// Cached for an hour. When the admin dashboard edits products it will call
// updateTag("products") so changes show up straight away.
async function getBestsellers() {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const db = await getDb();
  const products = await db
    .collection(PRODUCTS)
    .find(
      { isBestseller: true, isActive: true },
      {
        projection: {
          slug: 1,
          name: 1,
          category: 1,
          price: 1,
          compareAtPrice: 1,
          images: { $slice: 1 },
          colors: 1,
        },
      }
    )
    .sort({ createdAt: -1 })
    .limit(LIMIT)
    .toArray();

  // Plain objects only: ObjectId can't be passed to a client component
  return products.map((p) => ({
    id: p._id.toString(),
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    compareAtPrice: p.compareAtPrice ?? null,
    image: p.images[0],
    colors: p.colors,
  }));
}

export default async function Bestsellers() {
  const products = await getBestsellers();

  if (products.length === 0) return null;

  return (
    <section aria-labelledby="bestsellers-title" className="bg-white py-20 md:py-28">
      <div className="container-drave">
        <div className="mb-12 flex items-end justify-between gap-6">
          <Reveal>
            <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">
              The Selection
            </p>
            <h2
              id="bestsellers-title"
              className="font-serif text-4xl font-medium text-ink md:text-5xl"
            >
              Bestsellers
            </h2>
          </Reveal>

          <Reveal delay={0.2} y={0}>
            <Link
              href="/shop"
              className="group flex items-center gap-2 whitespace-nowrap text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors duration-300 hover:text-ink"
            >
              View All
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </Link>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
