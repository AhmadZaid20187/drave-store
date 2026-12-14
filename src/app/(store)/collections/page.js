import Link from "next/link";
import CollectionCard from "@/components/collections/CollectionCard";
import Reveal from "@/components/ui/Reveal";
import { getActiveCollections } from "@/lib/collections";

// /collections: every active collection as a large dark banner card, two per
// row. With an odd count the first one spans the full width, so rows stay full. Cached ("collections" and
// "products" tags), so admin changes show straight away.

export const metadata = {
  title: "Collections",
  description: "Explore DRAVE collections: curated drops of premium streetwear, from everyday essentials to limited pieces.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsPage() {
  const collections = await getActiveCollections();

  return (
    <div className="container-drave pb-24 pt-10 md:pt-16">
      <Reveal className="mb-12 md:mb-16">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">DRAVE</p>
        <h1 className="font-serif text-5xl font-medium text-ink md:text-6xl">Collections</h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-neutral-500">
          Pieces grouped the way we design them. Pick a story and shop the whole look.
        </p>
      </Reveal>

      {collections.length === 0 ? (
        <div className="border border-line bg-paper px-6 py-20 text-center">
          <p className="mb-6 text-sm text-neutral-500">New collections are on the way.</p>
          <Link
            href="/shop"
            className="inline-flex h-12 items-center bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
          >
            Shop everything
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {collections.map((collection, i) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              index={i}
              size={i === 0 && collections.length % 2 === 1 ? "large" : "default"}
            />
          ))}
        </div>
      )}
    </div>
  );
}
