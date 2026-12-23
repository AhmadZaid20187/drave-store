"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LogOut, Search, ShoppingBag, User, X } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";
import { useSession } from "@/lib/auth-client";
import { isAdminRole } from "@/lib/constants";

// MobileMenu: dark panel that slides in from the right on small screens.
// With reduced motion it fades in instead of sliding, and links don't stagger.
// Closes on the X button, the backdrop, the Escape key or any link.
// The Cart button closes the menu and opens the cart drawer.
// Shows "Account", "Sign out" (and "Admin" for admins) when signed in, "Sign in" otherwise.

const EASE = [0.25, 0.46, 0.45, 0.94];

export default function MobileMenu({ isOpen, onClose, links, cartCount = 0, onOpenCart }) {
  const shouldReduce = useReducedMotion();
  const closeButtonRef = useRef(null);
  const { data: session } = useSession();
  const user = session?.user;

  // While open: lock page scroll, close on Escape, move focus into the menu
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, onClose]);

  const panelMotion = shouldReduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" } };

  const linkMotion = (i) =>
    shouldReduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay: 0.15 + i * 0.08, ease: EASE },
        };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div key="mobile-menu" className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/60"
          />

          {/* Panel */}
          <motion.div
            {...panelMotion}
            transition={{ duration: shouldReduce ? 0.15 : 0.45, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="absolute inset-y-0 right-0 w-full max-w-sm bg-ink text-white"
          >
            {/* .grain sets position: relative, so it goes on this inner layer, not the panel */}
            <div className="grain flex h-full flex-col">
              <div className="relative z-10 flex h-[72px] items-center justify-between px-6">
                <Link href="/" onClick={onClose} aria-label="DRAVE home">
                  <Image
                    src="/assets/logo-white.png"
                    alt=""
                    width={759}
                    height={371}
                    sizes="120px"
                    className="h-7 w-auto"
                  />
                </Link>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="p-1 text-white/70 transition-colors hover:text-white"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              <nav className="relative z-10 flex flex-1 flex-col justify-center px-8">
                <ul>
                  {links.map((link, i) => (
                    <motion.li key={link.href} {...linkMotion(i)}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        className="block border-b border-white/10 py-4 font-serif text-4xl tracking-tight text-white/90 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <motion.div
                {...linkMotion(links.length)}
                className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-4 px-8 pb-10 text-[11px] uppercase tracking-[0.2em] text-white/60"
              >
                <Link
                  href={user ? "/account" : "/signin"}
                  onClick={onClose}
                  className="flex items-center gap-2 hover:text-white"
                >
                  <User className="h-4 w-4" strokeWidth={1.5} />
                  {user ? "Account" : "Sign in"}
                </Link>
                {isAdminRole(user?.role) && (
                  <Link href="/admin" onClick={onClose} className="hover:text-white">
                    Admin
                  </Link>
                )}
                <Link href="/shop" onClick={onClose} className="flex items-center gap-2 hover:text-white">
                  <Search className="h-4 w-4" strokeWidth={1.5} />
                  Search
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCart?.();
                  }}
                  className="flex items-center gap-2 uppercase tracking-[0.2em] hover:text-white"
                >
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.5} />
                  Cart ({cartCount})
                </button>
                {user && (
                  <SignOutButton
                    onDone={onClose}
                    className="flex items-center gap-2 uppercase tracking-[0.2em] hover:text-white disabled:opacity-60"
                  >
                    <LogOut className="h-4 w-4" strokeWidth={1.5} />
                    Sign out
                  </SignOutButton>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
