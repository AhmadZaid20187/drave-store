"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth-client";

// SignOutButton: signs out, then goes home and refreshes server components.
export default function SignOutButton({ className = "", children = "Sign out", onDone }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleClick() {
    setPending(true);
    await signOut();
    onDone?.();
    router.replace("/");
    router.refresh();
  }

  return (
    <button type="button" onClick={handleClick} disabled={pending} className={className}>
      {pending ? "Signing out…" : children}
    </button>
  );
}
