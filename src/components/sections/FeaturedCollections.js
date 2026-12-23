import Link from "next/link";
import { ArrowRight } from "lucide-react";
import CollectionCard from "@/components/collections/CollectionCard";
import Reveal from "@/components/ui/Reveal";
import { getFeaturedCollections } from "@/lib/collections";

// FeaturedCollections: up to 3 collections ticked "Feature on the homepage"
// in the admin, under Bestsellers. One or three: the first one is wide;
// two: side by side. Nothing renders when none are featured.
// Texts and how many (1-3) come from /admin/homepage.
export default async function FeaturedCollections({ label = "Curated", title = "Collections", limit = 3 }) {
  const collections = await getFeaturedCollections(limit);
  if (collections.length === 0) return null;

  return (
    <section aria-labelledby="featured-collections-title" className="bg-white py-20 md:py-28">
      <div className="container-drave">
        <div className="mb-12 flex items-end justify-between gap-6">
          <Reveal>
            {label && <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">{label}</p>}
            <h2 id="featured-collections-title" className="font-serif text-4xl font-medium text-ink md:text-5xl">
              {title}
            </h2>
          </Reveal>

          <Reveal delay={0.2} y={0}>
            <Link
              href="/collections"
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
          {collections.map((collection, i) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              index={i}
              headingLevel="h3"
              size={i === 0 && collections.length % 2 === 1 ? "large" : "default"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
