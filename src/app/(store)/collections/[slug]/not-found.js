import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Shown when /collections/[slug] calls notFound(): unknown slug or a hidden collection.
// Sits inside the store layout, so the navbar and footer stay.
export default function CollectionNotFound() {
  return (
    <div className="container-drave flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Error 404</p>
      <h1 className="mb-4 font-serif text-4xl font-medium text-ink md:text-5xl">
        Collection not found
      </h1>
      <p className="mb-10 max-w-sm text-sm leading-relaxed text-neutral-500">
        This collection may have ended or been renamed. The others are still here.
      </p>
      <Link
        href="/collections"
        className="inline-flex items-center gap-3 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-ink-3"
      >
        All collections
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </Link>
    </div>
  );
}
