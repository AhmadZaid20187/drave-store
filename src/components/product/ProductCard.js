"use client";

import CloudImage from "@/components/ui/CloudImage";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { formatPrice } from "@/lib/format";

// ProductCard: one product in a grid. The image uncovers itself from the
// bottom (clip-path) when scrolled into view and zooms to 1.04 on hover.
// product: { slug, name, category, price, compareAtPrice, image, colors }
// index: position in the grid, used to stagger the reveal

const EASE = [0.25, 0.46, 0.45, 0.94];

export default function ProductCard({ product, index = 0 }) {
  const shouldReduce = useReducedMotion();
  const href = `/products/${product.slug}`;
  const onSale = product.compareAtPrice > product.price;

  return (
    <article className="group">
      <Link href={href} className="block" aria-label={product.name}>
        <motion.div
          initial={shouldReduce ? false : { clipPath: "inset(100% 0% 0% 0%)" }}
          whileInView={{ clipPath: "inset(0% 0% 0% 0%)" }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.9, delay: (index % 4) * 0.1, ease: EASE }}
          className="relative mb-4 aspect-[3/4] overflow-hidden bg-neutral-100"
        >
          <CloudImage
            variant="card"
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 ease-[var(--ease-luxury)] motion-safe:group-hover:scale-[1.04]"
          />

          {onSale && (
            <span className="absolute left-3 top-3 bg-ink px-2 py-1 text-[9px] font-medium uppercase tracking-[0.2em] text-white">
              Sale
            </span>
          )}
        </motion.div>
      </Link>

      <div className="space-y-1.5">
        <p className="text-[10px] uppercase tracking-[0.2em] text-neutral-400">
          {product.category.replace("-", " ")}
        </p>

        <h3 className="text-sm font-medium text-ink">
          <Link href={href} className="transition-opacity hover:opacity-70">
            {product.name}
          </Link>
        </h3>

        <p className="flex items-center gap-2">
          <span className="text-sm font-medium text-ink">
            {formatPrice(product.price)}
          </span>
          {onSale && (
            <span className="text-xs text-neutral-400 line-through">
              <span className="sr-only">Was </span>
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </p>

        {product.colors?.length > 0 && (
          <ul className="flex items-center gap-1.5 pt-1" aria-label="Colors">
            {product.colors.slice(0, 4).map((color) => (
              <li
                key={color.name}
                title={color.name}
                className="h-3.5 w-3.5 rounded-full border border-line"
                style={{ backgroundColor: color.hex }}
              >
                <span className="sr-only">{color.name}</span>
              </li>
            ))}
            {product.colors.length > 4 && (
              <li className="text-[10px] text-neutral-400">
                +{product.colors.length - 4}
              </li>
            )}
          </ul>
        )}
      </div>
    </article>
  );
}
