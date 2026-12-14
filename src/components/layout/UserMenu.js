"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { User } from "lucide-react";
import SignOutButton from "@/components/auth/SignOutButton";
import { useSession } from "@/lib/auth-client";
import { isAdminRole } from "@/lib/constants";

// UserMenu: the navbar's account icon.
// Signed out (or still checking): a link to /signin.
// Signed in: opens a small menu with Account, Admin (admins only) and Sign out.
// Closes on outside click, Escape or picking an item.

const itemClass =
  "block w-full px-4 py-2.5 text-left text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:bg-bone";

export default function UserMenu({ className = "" }) {
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const shouldReduce = useReducedMotion();
  const rootRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const user = session?.user;

  if (isPending || !user) {
    return (
      <Link href="/signin" aria-label="Sign in" className={className}>
        <User className="h-5 w-5" strokeWidth={1.5} />
      </Link>
    );
  }

  const close = () => setOpen(false);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={`Account menu for ${user.name}`}
        aria-expanded={open}
        aria-controls={menuId}
        className={`${className} relative`}
      >
        <User className="h-5 w-5" strokeWidth={1.5} />
        {/* Small dot: signed in */}
        <span className="absolute bottom-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-current" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id={menuId}
            initial={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduce ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute right-0 top-full mt-3 w-60 border border-line bg-white py-2 text-ink shadow-lg"
          >
            <div className="border-b border-line px-4 pb-3 pt-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-neutral-500">{user.email}</p>
            </div>
            <div className="pt-2">
              <Link href="/account" onClick={close} className={itemClass}>
                Account
              </Link>
              {isAdminRole(user.role) && (
                <Link href="/admin" onClick={close} className={itemClass}>
                  Admin
                </Link>
              )}
              <SignOutButton onDone={close} className={`${itemClass} disabled:opacity-60`} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
