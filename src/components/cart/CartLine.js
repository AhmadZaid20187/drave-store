"use client";

import CloudImage from "@/components/ui/CloudImage";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { formatPrice } from "@/lib/format";

// CartLine: one cart row (image, name, color / size, quantity, price, remove).
// Used in the drawer and on the cart page (large = bigger image on the page).
// Warns when the line is unavailable or asks for more than is in stock.

export default function CartLine({ line, onNavigate, large = false }) {
  const { updateQuantity, removeItem } = useCart();
  const shouldReduce = useReducedMotion();

  const imageSize = large ? "h-32 w-24 md:h-36 md:w-28" : "h-24 w-20";
  const href = line.slug ? `/products/${line.slug}` : null;
  const maxQuantity = line.available
    ? Math.min(MAX_LINE_QUANTITY, Math.max(line.stock, 1))
    : MAX_LINE_QUANTITY;

  return (
    <motion.li
      layout={!shouldReduce}
      initial={shouldReduce ? { opacity: 0 } : { opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={shouldReduce ? { opacity: 0 } : { opacity: 0, x: 20 }}
      transition={{ duration: shouldReduce ? 0.15 : 0.3, ease: "easeOut" }}
      className="flex gap-4 border-b border-line py-6 first:pt-0 last:border-0"
    >
      {/* Image */}
      <div className={`relative shrink-0 overflow-hidden bg-neutral-100 ${imageSize}`}>
        {line.loaded && line.image && (
          <CloudImage
            variant="thumb"
            src={line.image}
            alt={line.name}
            fill
            sizes={large ? "112px" : "80px"}
            className={`object-cover ${line.available ? "" : "opacity-40 grayscale"}`}
          />
        )}
        {href && (
          <Link href={href} onClick={onNavigate} className="absolute inset-0" tabIndex={-1}>
            <span className="sr-only">{line.name}</span>
          </Link>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-1 flex items-start justify-between gap-3">
          {line.loaded ? (
            href ? (
              <Link
                href={href}
                onClick={onNavigate}
                className="text-xs font-medium uppercase leading-snug tracking-wider text-ink transition-opacity hover:opacity-60"
              >
                {line.name}
              </Link>
            ) : (
              <span className="text-xs font-medium uppercase tracking-wider text-neutral-400">
                Unavailable product
              </span>
            )
          ) : (
            <span className="mt-0.5 h-3 w-32 animate-pulse bg-neutral-100" aria-label="Loading" />
          )}

          <button
            type="button"
            onClick={() => removeItem(line.key)}
            aria-label={`Remove ${line.name ?? "item"} (${line.color} / ${line.size})`}
            className="shrink-0 p-0.5 text-neutral-400 transition-colors hover:text-ink"
          >
            <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <p className="mb-3 text-xs text-neutral-500">
          {line.color} / {line.size}
          {line.loaded && line.available && (
            <span className="text-neutral-400"> · {formatPrice(line.price)} each</span>
          )}
        </p>

        {/* Warnings */}
        {line.loaded && !line.available && (
          <p className="mb-3 text-xs text-red-600">{line.reason}. Please remove it.</p>
        )}
        {line.loaded && line.available && line.exceedsStock && (
          <p className="mb-3 text-xs text-red-600">
            {line.stock === 0 ? (
              "Sold out in this size and color. Please remove it."
            ) : (
              <>
                Only {line.stock} left.{" "}
                <button
                  type="button"
                  onClick={() => updateQuantity(line.key, line.stock)}
                  className="underline underline-offset-2 hover:text-red-800"
                >
                  Change to {line.stock}
                </button>
              </>
            )}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-3">
          {line.available !== false ? (
            <div className="flex h-8 items-center border border-line">
              <button
                type="button"
                onClick={() => updateQuantity(line.key, line.quantity - 1)}
                disabled={line.quantity <= 1}
                aria-label="Decrease quantity"
                className="flex h-8 w-8 items-center justify-center text-neutral-500 transition-colors hover:text-ink disabled:opacity-30"
              >
                <Minus className="h-3 w-3" strokeWidth={2} />
              </button>
              <span className="w-8 text-center text-xs font-medium" aria-live="polite">
                <span className="sr-only">Quantity </span>
                {line.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateQuantity(line.key, line.quantity + 1)}
                disabled={!line.loaded || line.quantity >= maxQuantity}
                aria-label="Increase quantity"
                className="flex h-8 w-8 items-center justify-center text-neutral-500 transition-colors hover:text-ink disabled:opacity-30"
              >
                <Plus className="h-3 w-3" strokeWidth={2} />
              </button>
            </div>
          ) : (
            <span />
          )}

          <span className="text-sm font-medium text-ink">
            {line.loaded && line.available ? formatPrice(line.lineTotal) : ""}
          </span>
        </div>
      </div>
    </motion.li>
  );
}
