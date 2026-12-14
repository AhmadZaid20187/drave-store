"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EyeOff, Trash2 } from "lucide-react";
import { deleteProductAction } from "@/app/admin/products/actions";

// DeleteProductButton: opens a confirm modal, then asks the server to delete.
// A product that is in any order can't be deleted (old orders need it), so
// the modal says it will be hidden instead. The server checks this again.

export default function DeleteProductButton({ id, name, orderCount, isActive }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const confirmRef = useRef(null);
  const inOrders = orderCount > 0;

  // Modal open: focus the main button, lock scroll, close on Escape
  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && !pending && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, pending]);

  function confirm() {
    setError("");
    startTransition(async () => {
      const result = await deleteProductAction(id);
      if (result?.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      if (result.deleted) {
        router.push("/admin/products");
        return;
      }
      setNotice(result.message);
    });
  }

  // Already hidden and in orders: nothing more this button can do
  if (inOrders && !isActive) {
    return (
      <p className={`text-xs ${notice ? "text-emerald-700" : "text-neutral-500"}`}>
        {notice ||
          `This product is in ${orderCount} ${orderCount === 1 ? "order" : "orders"}, so it can't be deleted. It is hidden from the store.`}
      </p>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-12 w-full items-center justify-center gap-2 border border-red-300 text-[11px] font-medium uppercase tracking-[0.2em] text-red-700 transition-colors hover:bg-red-50"
      >
        {inOrders ? <EyeOff className="h-4 w-4" strokeWidth={1.5} /> : <Trash2 className="h-4 w-4" strokeWidth={1.5} />}
        {inOrders ? "Hide product" : "Delete product"}
      </button>
      {notice && <p className="mt-2 text-xs text-emerald-700">{notice}</p>}

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => !pending && setOpen(false)} />
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            aria-describedby="delete-text"
            className="relative w-full max-w-md bg-white p-6 shadow-xl"
          >
            <h2 id="delete-title" className="mb-3 font-serif text-2xl text-ink">
              {inOrders ? "Hide this product?" : "Delete this product?"}
            </h2>
            <p id="delete-text" className="mb-6 text-sm text-neutral-600">
              {inOrders ? (
                <>
                  <strong className="font-medium text-ink">{name}</strong> is in {orderCount}{" "}
                  {orderCount === 1 ? "order" : "orders"}, so it can&apos;t be deleted. It will be hidden from the
                  store instead, and old orders will still show it.
                </>
              ) : (
                <>
                  <strong className="font-medium text-ink">{name}</strong> will be removed for good. This can&apos;t
                  be undone.
                </>
              )}
            </p>
            {error && (
              <p role="alert" className="mb-4 text-sm text-red-600">
                {error}
              </p>
            )}
            <div className="flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => setOpen(false)}
                disabled={pending}
                className="h-11 border border-neutral-300 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
              >
                Keep it
              </button>
              <button
                ref={confirmRef}
                type="button"
                onClick={confirm}
                disabled={pending}
                className="h-11 bg-red-700 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-red-800 disabled:opacity-60"
              >
                {pending ? "Working…" : inOrders ? "Hide product" : "Delete for good"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
