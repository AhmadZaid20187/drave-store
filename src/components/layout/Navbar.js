"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Menu, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import MobileMenu from "./MobileMenu";
import UserMenu from "./UserMenu";

// Navbar: fixed header with the announcement bar on top.
// On the homepage it is transparent over the dark hero until the page scrolls;
// everywhere else it is solid, and a spacer pushes the page below it.

const NAV_LINKS = [
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
];

// Reads window.scrollY without setState-in-effect, and is false on the server
function subscribeToScroll(callback) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

function useScrolled(offset = 20) {
  return useSyncExternalStore(
    subscribeToScroll,
    () => window.scrollY > offset,
    () => false
  );
}

const iconButton = "p-1 transition-opacity duration-300 hover:opacity-60";

export default function Navbar({ announcement, homeHero = true }) {
  const pathname = usePathname();
  const isScrolled = useScrolled();
  const shouldReduce = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const { itemCount, openCart } = useCart();

  // See-through only on the homepage, over the hero (it can be switched off in the admin)
  const isHome = pathname === "/" && homeHero;
  const isTransparent = isHome && !isScrolled;

  // Links fade down one by one when the page first loads
  const fadeDown = (i) =>
    shouldReduce
      ? {}
      : {
          initial: { opacity: 0, y: -6 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, delay: 0.1 + i * 0.07, ease: "easeOut" },
        };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-40">
        {/* Announcement bar collapses once the page scrolls */}
        <div
          className={`grid transition-[grid-template-rows] duration-300 ${
            isScrolled ? "grid-rows-[0fr]" : "grid-rows-[1fr]"
          }`}
        >
          <div className="overflow-hidden">{announcement}</div>
        </div>

        <nav
          aria-label="Main navigation"
          className={`transition-[background-color,border-color,color] duration-300 ${
            isTransparent
              ? "border-b border-transparent bg-transparent text-white"
              : "border-b border-line bg-white/95 text-ink backdrop-blur-md"
          }`}
        >
          <div className="container-drave flex h-[72px] items-center justify-between">
            <motion.div {...fadeDown(0)}>
              <Link href="/" aria-label="DRAVE home" className="relative block">
                {/* Two logos cross-fade so the switch is smooth */}
                <Image
                  src="/assets/logo.png"
                  alt=""
                  width={759}
                  height={371}
                  sizes="120px"
                  priority
                  className={`h-7 w-auto transition-opacity duration-300 md:h-8 ${
                    isTransparent ? "opacity-0" : "opacity-100"
                  }`}
                />
                <Image
                  src="/assets/logo-white.png"
                  alt=""
                  width={759}
                  height={371}
                  sizes="120px"
                  priority
                  className={`absolute inset-0 h-7 w-auto transition-opacity duration-300 md:h-8 ${
                    isTransparent ? "opacity-100" : "opacity-0"
                  }`}
                />
              </Link>
            </motion.div>

            {/* Center links: desktop only */}
            <ul className="hidden items-center gap-10 lg:flex">
              {NAV_LINKS.map((link, i) => (
                <motion.li key={link.href} {...fadeDown(i + 1)}>
                  <Link
                    href={link.href}
                    className="animated-underline text-[11px] font-medium uppercase tracking-[0.2em]"
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>

            <motion.div
              {...fadeDown(NAV_LINKS.length + 1)}
              className="flex items-center gap-4"
            >
              {/* Search page comes with the product list step */}
              <Link href="/shop" aria-label="Search products" className={iconButton}>
                <Search className="h-5 w-5" strokeWidth={1.5} />
              </Link>

              {/* Sign-in link, or the account menu when signed in */}
              <div className="hidden md:block">
                <UserMenu className={`${iconButton} block`} />
              </div>

              {/* Opens the cart drawer; the badge shows the number of items */}
              <button
                type="button"
                onClick={openCart}
                aria-label={`Cart, ${itemCount} ${itemCount === 1 ? "item" : "items"}`}
                className={`${iconButton} relative`}
              >
                <ShoppingBag className="h-5 w-5" strokeWidth={1.5} />
                <motion.span
                  key={itemCount}
                  initial={shouldReduce || itemCount === 0 ? false : { scale: 1.5 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 20 }}
                  className={`absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full px-0.5 text-[9px] font-medium transition-colors duration-300 ${
                    isTransparent ? "bg-bone text-ink" : "bg-ink text-white"
                  }`}
                >
                  {itemCount > 99 ? "99+" : itemCount}
                </motion.span>
              </button>

              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                aria-label="Open menu"
                aria-expanded={menuOpen}
                className={`${iconButton} lg:hidden`}
              >
                <Menu className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </motion.div>
          </div>
        </nav>
      </header>

      {/* Pages other than the homepage start below the fixed header (36px bar + 72px nav) */}
      {!isHome && <div aria-hidden="true" className="h-[108px]" />}

      <MobileMenu
        isOpen={menuOpen}
        onClose={closeMenu}
        links={NAV_LINKS}
        cartCount={itemCount}
        onOpenCart={openCart}
      />
    </>
  );
}
