import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Shown when /products/[slug] calls notFound(): unknown slug or an inactive product.
// Sits inside the store layout, so the navbar and footer stay.
export default function ProductNotFound() {
  return (
    <div className="container-drave flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Error 404</p>
      <h1 className="mb-4 font-serif text-4xl font-medium text-ink md:text-5xl">
        Product not found
      </h1>
      <p className="mb-10 max-w-sm text-sm leading-relaxed text-neutral-500">
        This piece may have sold out or been removed. The rest of the collection is still here.
      </p>
      <Link
        href="/shop"
        className="inline-flex items-center gap-3 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-ink-3"
      >
        Back to shop
        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
      </Link>
    </div>
  );
}
