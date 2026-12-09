"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";

const LINKS = [
  { label: "Shop", href: "/products" },
  { label: "T-Shirts", href: "/products?category=t-shirts" },
  { label: "Hoodies", href: "/products?category=hoodies" },
  { label: "Jackets", href: "/products?category=jackets" },
  { label: "Joggers", href: "/products?category=joggers" },
];

function subscribe(callback) {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
}

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const isScrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 10,
    () => false,
  );

  const isTransparent = pathname === "/" && !isScrolled && !isOpen;
  const closeMenu = () => setIsOpen(false);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,color] duration-500 ease-in-out ${
        isTransparent
          ? "bg-white/0 text-white shadow-[0_1px_0_transparent]"
          : "bg-white text-ink shadow-[0_1px_0_var(--border)]"
      }`}
    >
      <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="lg:hidden"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link
            href="/"
            onClick={closeMenu}
            aria-label="DRAVE home"
            className="relative block"
          >
            <Image
              src="/assets/logo.png"
              alt=""
              width={60}
              height={29}
              loading="eager"
              className={`transition-opacity duration-500 ${
                isTransparent ? "opacity-0" : "opacity-100"
              }`}
            />
            <Image
              src="/assets/logo-white.png"
              alt=""
              width={60}
              height={29}
              loading="eager"
              className={`absolute inset-0 transition-opacity duration-500 ${
                isTransparent ? "opacity-100" : "opacity-0"
              }`}
            />
          </Link>
        </div>

        <ul className="hidden gap-8 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-[11px] font-semibold uppercase tracking-[0.2em] transition-opacity hover:opacity-60"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-5">
          <Link href="/products" aria-label="Search products">
            <Search size={18} />
          </Link>
          <Link href="/sign-in" aria-label="Account">
            <User size={18} />
          </Link>
          <button type="button" aria-label="Open cart">
            <ShoppingBag size={18} />
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden bg-white text-ink lg:hidden"
          >
            <ul className="border-t border-border px-5 py-3">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="block py-3 text-xs font-semibold uppercase tracking-[0.2em]"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
