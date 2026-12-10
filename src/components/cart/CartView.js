"use client";

import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { useCart, useHasMounted } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import CartLine from "./CartLine";
import { useCartDetails } from "./useCartDetails";

// CartView: the body of the /cart page. Lines on the left, summary on the right.
// The saved cart only exists in the browser, so a skeleton shows until it loads
// (otherwise the empty state would flash first).

export default function CartView() {
  const hasMounted = useHasMounted();
  const { itemCount, clearCart } = useCart();
  const { lines, subtotal, isLoading, error, hasProblems, retry } = useCartDetails();

  if (!hasMounted) return <CartSkeleton />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center border-t border-line py-24 text-center">
        <ShoppingBag className="mb-5 h-12 w-12 text-neutral-300" strokeWidth={1} />
        <p className="mb-2 font-serif text-3xl text-ink">Your cart is empty</p>
        <p className="mb-8 text-sm text-neutral-500">Find something you like in the shop.</p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-3 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
        >
          Shop now
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
      <section aria-label="Cart items">
        <div className="mb-6 flex items-center justify-between border-b border-line pb-4">
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </p>
          <button
            type="button"
            onClick={clearCart}
            className="text-[11px] uppercase tracking-[0.2em] text-neutral-500 underline-offset-4 transition-colors hover:text-ink hover:underline"
          >
            Clear cart
          </button>
        </div>
        <ul>
          <AnimatePresence initial={false}>
            {lines.map((line) => (
              <CartLine key={line.key} line={line} large />
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <aside className="h-fit bg-paper p-6 md:p-8 lg:sticky lg:top-[124px]">
        <h2 className="mb-6 text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
          Order summary
        </h2>

        {error && (
          <p className="mb-4 text-xs text-red-600" role="alert">
            {error}{" "}
            <button type="button" onClick={retry} className="underline underline-offset-2">
              Try again
            </button>
          </p>
        )}

        <dl className="mb-6 space-y-3 border-b border-line pb-6 text-sm">
          <div className="flex justify-between">
            <dt className="text-neutral-500">Subtotal</dt>
            <dd className={`text-ink transition-opacity ${isLoading ? "opacity-40" : ""}`}>
              {formatPrice(subtotal)}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Shipping</dt>
            <dd className="text-neutral-500">At checkout</dd>
          </div>
        </dl>

        <div className="mb-6 flex items-baseline justify-between">
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
            Total before shipping
          </span>
          <span
            className={`text-lg font-medium text-ink transition-opacity ${
              isLoading ? "opacity-40" : ""
            }`}
            aria-busy={isLoading}
          >
            {formatPrice(subtotal)}
          </span>
        </div>

        {hasProblems && !isLoading && (
          <p className="mb-4 text-xs text-red-600">Fix the items marked in red to check out.</p>
        )}

        {hasProblems ? (
          <span
            aria-disabled="true"
            className="flex h-[52px] w-full cursor-not-allowed items-center justify-center bg-neutral-300 text-[11px] font-medium uppercase tracking-[0.2em] text-white"
          >
            Checkout
          </span>
        ) : (
          <Link
            href="/checkout"
            className="flex h-[52px] w-full items-center justify-center gap-3 bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
          >
            Checkout
            <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        )}

        <ul className="mt-6 space-y-2 text-xs text-neutral-500">
          <li>Cash on delivery available</li>
          <li>Free delivery on orders above ৳5,000</li>
        </ul>

        <Link
          href="/shop"
          className="mt-6 inline-block text-[11px] uppercase tracking-[0.2em] text-ink underline underline-offset-4 hover:opacity-60"
        >
          Continue shopping
        </Link>
      </aside>
    </div>
  );
}

export function CartSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading cart" className="grid animate-pulse gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
      <div>
        <div className="mb-6 h-3 w-24 bg-neutral-100" />
        {[0, 1].map((i) => (
          <div key={i} className="flex gap-4 border-b border-line py-6">
            <div className="h-32 w-24 bg-neutral-100" />
            <div className="flex-1 space-y-3">
              <div className="h-3 w-40 bg-neutral-100" />
              <div className="h-3 w-24 bg-neutral-100" />
            </div>
          </div>
        ))}
      </div>
      <div className="h-72 bg-neutral-100" />
    </div>
  );
}
