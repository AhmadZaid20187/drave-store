import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/ui/Reveal";

// Two homepage sections, each switched on/off in /admin/homepage:
// PromoMarquee: a moving strip of short promo lines (texts from the admin).
// PromoBanners: two dark grain banners side by side (stacked on phones)
// linking into the shop. Server components; banner text fades in with Reveal.

const DEFAULT_MARQUEE_ITEMS = [
  "Free shipping above ৳5,000",
  "Cash on delivery",
  "New drop live",
  "Built different",
];

const BANNERS = [
  {
    image: "/assets/hero/hero-5.jpg",
    label: "Outerwear",
    title: "Jackets for the Cold Months",
    cta: "Shop Jackets",
    href: "/shop?category=jackets",
  },
  {
    image: "/assets/hero/hero-2.jpg",
    label: "Everyday",
    title: "Heavyweight Hoodies",
    cta: "Shop Hoodies",
    href: "/shop?category=hoodies",
  },
];

export function PromoMarquee({ items: lines = DEFAULT_MARQUEE_ITEMS }) {
  if (lines.length === 0) return null;
  // The list is repeated and moved -50%, so the loop has no visible seam
  const items = [...lines, ...lines];

  return (
    <div className="overflow-hidden border-y border-line bg-bone py-3" aria-label="Store promotions">
      <ul className="flex w-max animate-marquee">
        {[...items, ...items].map((item, i) => (
          <li
            key={i}
            aria-hidden={i >= lines.length}
            className="flex items-center whitespace-nowrap text-[11px] uppercase tracking-[0.25em] text-ink"
          >
            <span className="mx-8">{item}</span>
            <span className="text-neutral-400">/</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function PromoBanners() {
  return (
    <section aria-label="Promotions">
      <div className="grid md:grid-cols-2">
        {BANNERS.map((banner) => (
          <Link
            key={banner.href}
            href={banner.href}
            className="grain group relative flex min-h-[420px] items-end overflow-hidden bg-ink text-white md:min-h-[560px]"
          >
            <Image
              src={banner.image}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover opacity-60 transition-transform duration-700 ease-[var(--ease-luxury)] motion-safe:group-hover:scale-[1.04]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

            <Reveal className="relative z-10 p-8 md:p-12">
              <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-white/60">
                {banner.label}
              </p>
              <h2 className="mb-6 max-w-xs font-serif text-3xl font-medium leading-tight md:text-4xl">
                {banner.title}
              </h2>
              <span className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[11px] uppercase tracking-[0.2em] transition-colors group-hover:border-white">
                {banner.cta}
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                  strokeWidth={1.5}
                />
              </span>
            </Reveal>
          </Link>
        ))}
      </div>
    </section>
  );
}
