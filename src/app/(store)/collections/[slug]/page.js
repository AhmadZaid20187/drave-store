import { Suspense } from "react";
import CloudImage from "@/components/ui/CloudImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";
import { getActiveCollectionSlugs, getCollectionBySlug } from "@/lib/collections";
import CollectionLoading from "./loading";

// /collections/[slug]: dark banner hero, the description, then the
// collection's active products (in the order set in the admin).
// A missing or hidden collection shows not-found.js. params is read inside
// <Suspense> so clicks from /collections show the skeleton at once.

// Prerender every active collection. Cache Components needs at least one
// value, so with none there is a placeholder that 404s.
export async function generateStaticParams() {
  const rows = await getActiveCollectionSlugs();
  return rows.length > 0 ? rows.map(({ slug }) => ({ slug })) : [{ slug: "placeholder" }];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) return { title: "Collection not found" };

  return {
    title: `${collection.name} Collection`,
    description: collection.description,
    alternates: { canonical: `/collections/${collection.slug}` },
    openGraph: {
      title: `${collection.name} | DRAVE`,
      description: collection.description,
      images: [{ url: collection.bannerImage, alt: collection.name }],
    },
  };
}

export default function CollectionPage({ params }) {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }) {
  const { slug } = await params;
  const collection = await getCollectionBySlug(slug);
  if (!collection) notFound();

  const count = collection.products.length;

  return (
    <div className="pb-24">
      {/* Banner hero */}
      <section aria-labelledby="collection-title" className="relative h-[62svh] min-h-[420px] overflow-hidden bg-ink text-white">
        <CloudImage
          variant="banner"
          src={collection.bannerImage}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[center_30%]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
        <div className="pointer-events-none absolute inset-0">
          <div className="grain h-full w-full" />
        </div>

        <div className="container-drave relative z-10 flex h-full flex-col justify-between py-6 md:py-10">
          <Link
            href="/collections"
            className="-ml-1 inline-flex w-fit items-center gap-1.5 p-1 text-[11px] uppercase tracking-[0.2em] text-white/70 transition-colors hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
            All collections
          </Link>

          <Reveal y={20}>
            <p className="mb-4 text-[11px] uppercase tracking-[0.3em] text-white/60">
              Collection · {count} {count === 1 ? "piece" : "pieces"}
            </p>
            <h1 id="collection-title" className="max-w-3xl font-serif text-5xl font-medium leading-[0.95] tracking-tight md:text-7xl">
              {collection.name}
            </h1>
          </Reveal>
        </div>
      </section>

      <div className="container-drave">
        <Reveal className="mx-auto max-w-2xl py-14 text-center md:py-20">
          <p className="text-base leading-relaxed text-neutral-600 md:text-lg">{collection.description}</p>
        </Reveal>

        {count === 0 ? (
          <div className="border border-line bg-paper px-6 py-16 text-center">
            <p className="mb-6 text-sm text-neutral-500">The pieces in this collection are coming back soon.</p>
            <Link
              href="/shop"
              className="inline-flex h-12 items-center bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
            >
              Shop everything
            </Link>
          </div>
        ) : (
          <section aria-label={`${collection.name} products`}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
              {collection.products.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
