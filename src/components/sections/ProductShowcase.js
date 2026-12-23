import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";

// ProductShowcase: a homepage row of product cards with a small label,
// a serif title and a "View All" link. Used by New Arrivals and Bestsellers.

export default function ProductShowcase({ id, label, title, products, href = "/shop", tone = "bg-white" }) {
  if (products.length === 0) return null;

  return (
    <section aria-labelledby={id} className={`${tone} py-20 md:py-28`}>
      <div className="container-drave">
        <div className="mb-12 flex items-end justify-between gap-6">
          <Reveal>
            {label && <p className="mb-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">{label}</p>}
            <h2 id={id} className="font-serif text-4xl font-medium text-ink md:text-5xl">
              {title}
            </h2>
          </Reveal>

          <Reveal delay={0.2} y={0}>
            <Link
              href={href}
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
