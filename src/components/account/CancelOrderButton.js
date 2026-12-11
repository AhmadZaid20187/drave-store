"use client";

import { useState, useTransition } from "react";
import { cancelOrderAction } from "@/app/(store)/account/actions";

// CancelOrderButton: asks to confirm, then cancels a pending order on the
// server (which puts the stock back). The page refreshes with the new status.

export default function CancelOrderButton({ orderId }) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function cancel() {
    setError("");
    startTransition(async () => {
      const result = await cancelOrderAction(orderId);
      if (result?.error) setError(result.error);
      setConfirming(false);
    });
  }

  if (!confirming) {
    return (
      <div className="text-right">
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="h-11 border border-ink px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-white"
        >
          Cancel order
        </button>
        {error && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div role="alertdialog" aria-label="Cancel this order?" className="border border-red-200 bg-red-50 p-4 text-sm">
      <p className="mb-3 text-red-800">Cancel this order? This can&apos;t be undone.</p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={cancel}
          disabled={pending}
          className="h-10 bg-red-700 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-red-800 disabled:opacity-60"
        >
          {pending ? "Cancelling…" : "Yes, cancel"}
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          disabled={pending}
          className="h-10 border border-neutral-300 bg-white px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
        >
          Keep order
        </button>
      </div>
    </div>
  );
}
