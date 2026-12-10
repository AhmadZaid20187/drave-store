"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import CartLine from "./CartLine";
import { useCartDetails } from "./useCartDetails";

// CartDrawer: cart panel that springs in from the right over a dark overlay.
// Closes on the X, the overlay or Escape, and locks page scroll while open.
// With reduced motion it fades instead of sliding.
// Lines are joined with live price and stock from /api/cart while it is open.

export default function CartDrawer() {
  const { isOpen, closeCart, itemCount } = useCart();
  const { lines, subtotal, isLoading, error, hasProblems, retry } = useCartDetails(isOpen);
  const shouldReduce = useReducedMotion();
  const closeButtonRef = useRef(null);

  // While open: lock scroll, close on Escape, focus the close button,
  // then give focus back to whatever opened the drawer
  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") closeCart();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      if (previousFocus instanceof HTMLElement) previousFocus.focus();
    };
  }, [isOpen, closeCart]);

  const panelMotion = shouldReduce
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { x: "100%" },
        animate: { x: 0 },
        exit: { x: "100%" },
        transition: { type: "spring", stiffness: 300, damping: 35 },
      };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div key="cart-drawer" className="fixed inset-0 z-50">
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduce ? 0.15 : 0.3 }}
            onClick={closeCart}
            className="absolute inset-0 bg-ink/60"
          />

          {/* Panel */}
          <motion.div
            {...panelMotion}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-drawer-title"
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-line px-6">
              <h2
                id="cart-drawer-title"
                className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
              >
                <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                Your Cart ({itemCount})
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeCart}
                aria-label="Close cart"
                className="p-1 text-neutral-500 transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
                <ShoppingBag className="h-12 w-12 text-neutral-300" strokeWidth={1} />
                <div>
                  <p className="mb-1 font-serif text-2xl text-ink">Your cart is empty</p>
                  <p className="text-sm text-neutral-500">Find something you like in the shop.</p>
                </div>
                <Link
                  href="/shop"
                  onClick={closeCart}
                  className="inline-flex items-center gap-3 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
                >
                  Shop now
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-6 py-6">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => (
                      <CartLine key={line.key} line={line} onNavigate={closeCart} />
                    ))}
                  </AnimatePresence>
                </ul>

                <div className="shrink-0 border-t border-line px-6 py-6">
                  {error && (
                    <p className="mb-4 text-xs text-red-600" role="alert">
                      {error}{" "}
                      <button type="button" onClick={retry} className="underline underline-offset-2">
                        Try again
                      </button>
                    </p>
                  )}

                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-neutral-500">
                      Subtotal
                    </span>
                    <span
                      className={`text-base font-medium text-ink transition-opacity ${
                        isLoading ? "opacity-40" : ""
                      }`}
                      aria-busy={isLoading}
                    >
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <p className="mb-5 text-xs text-neutral-400">
                    Shipping is calculated at checkout.
                  </p>

                  {hasProblems && !isLoading && (
                    <p className="mb-4 text-xs text-red-600">
                      Fix the items marked in red to check out.
                    </p>
                  )}

                  <div className="space-y-3">
                    {hasProblems ? (
                      <span
                        aria-disabled="true"
                        className="flex h-12 w-full cursor-not-allowed items-center justify-center gap-3 bg-neutral-300 text-[11px] font-medium uppercase tracking-[0.2em] text-white"
                      >
                        Checkout
                      </span>
                    ) : (
                      <Link
                        href="/checkout"
                        onClick={closeCart}
                        className="flex h-12 w-full items-center justify-center gap-3 bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
                      >
                        Checkout
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                      </Link>
                    )}
                    <Link
                      href="/cart"
                      onClick={closeCart}
                      className="flex h-12 w-full items-center justify-center border border-ink text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-bone"
                    >
                      View cart
                    </Link>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
