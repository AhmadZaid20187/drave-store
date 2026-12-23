"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/components/auth/auth-messages";

// DeleteAccount: "Delete account" section at the bottom of /account/profile.
// Opens a modal that asks for the password, then calls Better Auth's
// delete-user endpoint. The server checks the rules again
// (src/lib/account-deletion.js): customers only, no orders in progress.
// blockedReason: shown instead of the button when deleting isn't possible yet.

const inputClass =
  "h-12 w-full border border-neutral-300 bg-white px-4 text-sm text-ink outline-none transition-colors focus:border-ink";

export default function DeleteAccount({ blockedReason = "" }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const inputRef = useRef(null);
  const titleId = useId();
  const textId = useId();

  // Modal open: focus the password, lock scroll, close on Escape
  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && !pending && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, pending]);

  async function confirm(event) {
    event.preventDefault();
    if (pending) return;
    if (!password) {
      setError("Enter your password to confirm.");
      return;
    }
    setPending(true);
    setError("");
    const { error: failed } = await authClient.deleteUser({ password });
    if (failed) {
      setPending(false);
      setError(authErrorMessage(failed));
      return;
    }
    // Signed out now: show the confirmation and refresh server components
    router.replace("/signin?deleted=1");
    router.refresh();
  }

  return (
    <section aria-labelledby="delete-account-title" className="mt-16 max-w-md border-t border-line pt-10">
      <h2 id="delete-account-title" className="mb-2 text-[11px] font-medium uppercase tracking-[0.2em] text-red-700">
        Delete account
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-neutral-500">
        This permanently deletes your account, saved addresses and phone number. Past orders stay in DRAVE&apos;s
        records but are no longer linked to you.
      </p>

      {blockedReason ? (
        <p className="border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{blockedReason}</p>
      ) : (
        <button
          type="button"
          onClick={() => {
            setPassword("");
            setError("");
            setOpen(true);
          }}
          className="inline-flex h-12 items-center gap-2 border border-red-300 px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-red-700 transition-colors hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4" strokeWidth={1.5} />
          Delete my account
        </button>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => !pending && setOpen(false)} />
          <form
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={textId}
            onSubmit={confirm}
            noValidate
            className="relative w-full max-w-md bg-white p-6 shadow-xl"
          >
            <h3 id={titleId} className="mb-3 font-serif text-2xl text-ink">
              Delete your account?
            </h3>
            <p id={textId} className="mb-5 text-sm leading-relaxed text-neutral-600">
              This can&apos;t be undone. You&apos;ll be signed out, and you can sign up again later with the same email
              as a new account.
            </p>

            <label htmlFor="delete-password" className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
              Your password
            </label>
            <input
              ref={inputRef}
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              disabled={pending}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "delete-error" : undefined}
              className={inputClass}
            />
            {error && (
              <p id="delete-error" role="alert" className="mt-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="h-11 border border-neutral-300 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
              >
                Keep account
              </button>
              <button
                type="submit"
                disabled={pending}
                className="h-11 bg-red-700 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-red-800 disabled:opacity-60"
              >
                {pending ? "Deleting…" : "Delete account"}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
