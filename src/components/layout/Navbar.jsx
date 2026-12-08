"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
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
      className={`sticky top-0 z-40 border-b transition-colors ${
        isTransparent
          ? "border-transparent bg-transparent text-white"
          : "border-border bg-white text-ink"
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

          <Link href="/" onClick={closeMenu}>
            <Image
              src={
                isTransparent ? "/assets/logo-white.png" : "/assets/logo.png"
              }
              alt="DRAVE"
              width={60}
              height={29}
              loading="eager"
            />
          </Link>
        </div>

        <ul className="hidden gap-8 lg:flex">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="text-[11px] font-semibold uppercase tracking-[0.2em] hover:opacity-60"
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

      {isOpen && (
        <ul className="border-t border-border bg-white px-5 py-3 lg:hidden">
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
      )}
    </header>
  );
}
