"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, MapPin, Package, User } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";

// AccountNav: the account section's menu. A sidebar on desktop and a
// scrollable row of tabs on phones. The current page is highlighted.

const ITEMS = [
  { label: "Overview", href: "/account", icon: LayoutDashboard },
  { label: "Orders", href: "/account/orders", icon: Package },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Profile", href: "/account/profile", icon: User },
];

function isActive(pathname, href) {
  return href === "/account" ? pathname === "/account" : pathname.startsWith(href);
}

export default function AccountNav({ name }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Account">
      {/* Phones: tabs */}
      <ul className="scrollbar-none -mx-6 flex gap-1 overflow-x-auto border-b border-line px-6 lg:hidden">
        {ITEMS.map(({ label, href }) => {
          const active = isActive(pathname, href);
          return (
            <li key={href} className="shrink-0">
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`block border-b-2 px-3 py-3 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  active ? "border-ink text-ink" : "border-transparent text-neutral-500 hover:text-ink"
                }`}
              >
                {label}
              </Link>
            </li>
          );
        })}
        <li className="shrink-0">
          <SignOutButton className="block border-b-2 border-transparent px-3 py-3 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink disabled:opacity-60">
            Sign out
          </SignOutButton>
        </li>
      </ul>

      {/* Desktop: sidebar */}
      <div className="hidden lg:block">
        <div className="mb-8 border-b border-line pb-8">
          <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-neutral-400">Account</p>
          <p className="truncate text-sm font-medium text-ink">{name}</p>
        </div>
        <ul className="space-y-0.5">
          {ITEMS.map(({ label, href, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-[0.12em] transition-colors ${
                    active ? "bg-bone text-ink" : "text-neutral-500 hover:bg-white hover:text-ink"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={active ? 2 : 1.5} />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-8 border-t border-line pt-8">
          <SignOutButton className="flex w-full items-center gap-3 px-3 py-2.5 text-xs uppercase tracking-[0.12em] text-neutral-400 transition-colors hover:text-ink disabled:opacity-60">
            <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
            Sign out
          </SignOutButton>
        </div>
      </div>
    </nav>
  );
}
