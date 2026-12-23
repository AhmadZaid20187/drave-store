"use client";

import CloudImage from "@/components/ui/CloudImage";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

// CollectionCard: large dark banner card for one collection (collections page
// and the homepage). The image uncovers itself from the bottom (clip-path)
// when scrolled into view and zooms to 1.04 on hover; film grain on top.
// collection: { slug, name, description, bannerImage, productCount }
// size: "large" (wide 16:9, spans two columns) or "default" (4:5)

const EASE = [0.25, 0.46, 0.45, 0.94];

export default function CollectionCard({ collection, index = 0, size = "default", headingLevel = "h2" }) {
  const shouldReduce = useReducedMotion();
  const Heading = headingLevel;
  const large = size === "large";
  const pieces = `${collection.productCount} ${collection.productCount === 1 ? "piece" : "pieces"}`;

  return (
    <motion.article
      initial={shouldReduce ? false : { opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: shouldReduce ? 0 : (index % 3) * 0.1, ease: EASE }}
      className={large ? "md:col-span-2" : ""}
    >
      <Link
        href={`/collections/${collection.slug}`}
        className="group relative block overflow-hidden bg-ink"
        aria-label={`${collection.name}, ${pieces}`}
      >
        <div className={`relative ${large ? "aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/9]" : "aspect-[4/5]"}`}>
          <motion.div
            className="absolute inset-0"
            initial={shouldReduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
            whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.9, delay: (index % 3) * 0.1 + 0.1, ease: EASE }}
          >
            <CloudImage
              variant="banner"
              src={collection.bannerImage}
              alt=""
              fill
              sizes={large ? "100vw" : "(max-width: 768px) 100vw, 50vw"}
              className="object-cover object-[center_30%] transition-transform duration-700 ease-[var(--ease-luxury)] motion-safe:group-hover:scale-[1.04]"
            />
          </motion.div>

          {/* Gradient for the text, then film grain (on its own layer: .grain sets position) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 transition-colors duration-500" />
          <div className="pointer-events-none absolute inset-0">
            <div className="grain h-full w-full" />
          </div>

          <div className="absolute inset-0 z-10 flex flex-col justify-end p-6 text-white md:p-10">
            <p className="mb-3 text-[10px] uppercase tracking-[0.25em] text-white/60">{pieces}</p>
            <Heading className={`mb-3 font-serif font-medium leading-[0.95] ${large ? "text-4xl md:text-6xl" : "text-3xl md:text-4xl"}`}>
              {collection.name}
            </Heading>
            {collection.description && (
              <p className={`mb-5 max-w-md text-sm leading-relaxed text-white/70 ${large ? "" : "line-clamp-2"}`}>
                {collection.description}
              </p>
            )}
            <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/80 transition-colors group-hover:text-white">
              Explore
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-300 motion-safe:group-hover:translate-x-1"
                strokeWidth={1.5}
              />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
