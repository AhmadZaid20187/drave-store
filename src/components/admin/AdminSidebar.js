"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, LayoutTemplate, Layers, LayoutDashboard, LogOut, Menu, Package, ShoppingBag, UserCog, Users, X } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";

// AdminSidebar: dark DRAVE sidebar for /admin. Fixed on large screens; on
// phones and tablets a top bar with a menu button opens it as a drawer.
// Only navigation: every admin page checks requireAdmin() on its own.
// "Users" shows for super admins only (the page itself checks requireSuperAdmin()).

const ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/homepage", label: "Homepage", icon: LayoutTemplate },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/collections", label: "Collections", icon: Layers },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/users", label: "Users", icon: UserCog, superadminOnly: true },
];

function isActive(pathname, item) {
  return item.exact ? pathname === item.href : pathname.startsWith(item.href);
}

function Logo() {
  return (
    <Link href="/admin" aria-label="Admin overview" className="flex items-center gap-3">
      <Image src="/assets/logo-white.png" alt="" width={759} height={371} sizes="100px" className="h-6 w-auto" />
      <span className="border-l border-white/20 pl-3 text-[10px] uppercase tracking-[0.3em] text-white/50">
        Admin
      </span>
    </Link>
  );
}

function NavList({ pathname, user, onNavigate }) {
  return (
    <div className="flex h-full flex-col">
      <nav aria-label="Admin" className="flex-1">
        <p className="mb-4 px-3 text-[10px] uppercase tracking-[0.3em] text-white/40">Manage</p>
        <ul className="space-y-1">
          {ITEMS.filter((item) => !item.superadminOnly || user.role === "superadmin").map((item) => {
            const Icon = item.icon;
            if (item.soon) {
              return (
                <li key={item.href}>
                  <span className="flex items-center gap-3 px-3 py-2.5 text-[11px] uppercase tracking-[0.15em] text-white/30">
                    <Icon className="h-4 w-4" strokeWidth={1.5} />
                    {item.label}
                    <span className="ml-auto text-[9px] tracking-[0.2em] text-white/30">Soon</span>
                  </span>
                </li>
              );
            }
            const active = isActive(pathname, item);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 text-[11px] uppercase tracking-[0.15em] transition-colors ${
                    active ? "bg-white text-ink" : "text-white/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="space-y-1 border-t border-white/10 pt-5">
        <p className="truncate px-3 pb-3 text-xs text-white/50" title={user.email}>
          {user.name}
        </p>
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 text-[11px] uppercase tracking-[0.15em] text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          Back to store
        </Link>
        <SignOutButton className="flex w-full items-center gap-3 px-3 py-2.5 text-[11px] uppercase tracking-[0.15em] text-white/70 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60">
          <LogOut className="h-4 w-4" strokeWidth={1.5} />
          Sign out
        </SignOutButton>
      </div>
    </div>
  );
}

export default function AdminSidebar({ user }) {
  const pathname = usePathname();
  const shouldReduce = useReducedMotion();
  const [open, setOpen] = useState(false);

  // Drawer open: lock page scroll and close on Escape
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const panelMotion = shouldReduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : { initial: { x: "-100%" }, animate: { x: 0 }, exit: { x: "-100%" } };

  return (
    <>
      {/* Large screens: fixed sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-ink text-white lg:block">
        <div className="absolute inset-0">
          <div className="grain h-full w-full" />
        </div>
        <div className="relative z-10 flex h-full flex-col px-5 py-7">
          <div className="mb-10 px-3">
            <Logo />
          </div>
          <NavList pathname={pathname} user={user} />
        </div>
      </aside>

      {/* Small screens: top bar + drawer */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-ink px-4 text-white lg:hidden">
        <Logo />
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open admin menu"
          aria-expanded={open}
          className="flex h-10 w-10 items-center justify-center"
        >
          <Menu className="h-5 w-5" strokeWidth={1.5} />
        </button>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div key="admin-menu" className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              className="absolute inset-0 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Admin menu"
              className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-ink px-5 py-5 text-white"
              transition={{ type: "spring", stiffness: 380, damping: 38 }}
              {...panelMotion}
            >
              <div className="mb-8 flex items-center justify-between pl-3">
                <Logo />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close admin menu"
                  autoFocus
                  className="flex h-10 w-10 items-center justify-center"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>
              <NavList pathname={pathname} user={user} onNavigate={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
