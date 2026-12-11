"use client";

import { useState, useTransition } from "react";
import { updateOrderStatusAction } from "@/app/admin/orders/actions";
import { STATUS_LABELS, nextStatuses } from "@/lib/order-status";

// StatusUpdater: buttons for the next allowed statuses of an order.
// The server checks the step again, so these buttons are only a convenience.
// Cancelling asks first, because it puts the stock back and can't be undone.

const ACTION_LABELS = {
  confirmed: "Confirm order",
  shipped: "Mark as shipped",
  delivered: "Mark as delivered",
  cancelled: "Cancel order",
};

export default function StatusUpdater({ orderId, status, paymentMethod }) {
  const [pending, startTransition] = useTransition();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [error, setError] = useState("");
  const steps = nextStatuses(status);

  if (steps.length === 0) {
    return (
      <p className="text-sm text-neutral-500">
        This order is {STATUS_LABELS[status].toLowerCase()}. There are no more steps.
      </p>
    );
  }

  function move(to) {
    setError("");
    startTransition(async () => {
      const result = await updateOrderStatusAction({ orderId, from: status, to });
      if (result?.error) setError(result.error);
      setConfirmCancel(false);
    });
  }

  const forward = steps.filter((s) => s !== "cancelled");
  const canCancel = steps.includes("cancelled");

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {forward.map((to) => (
          <button
            key={to}
            type="button"
            disabled={pending}
            onClick={() => move(to)}
            className="h-11 bg-ink px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:opacity-60"
          >
            {pending ? "Saving…" : ACTION_LABELS[to]}
          </button>
        ))}
        {canCancel && !confirmCancel && (
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmCancel(true)}
            className="h-11 border border-red-300 px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
          >
            Cancel order
          </button>
        )}
      </div>

      {forward.includes("delivered") && paymentMethod === "cod" && (
        <p className="mt-3 text-xs text-neutral-500">Marking it delivered also marks the cash as paid.</p>
      )}

      {confirmCancel && (
        <div role="alertdialog" aria-label="Cancel this order?" className="mt-4 border border-red-200 bg-red-50 p-4 text-sm">
          <p className="mb-3 text-red-800">Cancel this order? The items go back into stock. This can&apos;t be undone.</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => move("cancelled")}
              disabled={pending}
              className="h-10 bg-red-700 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-red-800 disabled:opacity-60"
            >
              {pending ? "Cancelling…" : "Yes, cancel"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmCancel(false)}
              disabled={pending}
              className="h-10 border border-neutral-300 bg-white px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
            >
              Keep order
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
