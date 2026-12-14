"use client";

import { useEffect, useId, useRef } from "react";

// ConfirmDialog: small centred modal for admin actions that need a second
// look. Focuses the confirm button, locks page scroll, closes on Escape or a
// click outside (not while the action is running).
// tone="danger" makes the confirm button red.

export default function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "default",
  pending = false,
  error = "",
  onConfirm,
  onClose,
}) {
  const confirmRef = useRef(null);
  const titleId = useId();
  const textId = useId();

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => event.key === "Escape" && !pending && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, pending, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={() => !pending && onClose()} />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="relative w-full max-w-md bg-white p-6 text-left shadow-xl"
      >
        <h2 id={titleId} className="mb-3 font-serif text-2xl text-ink">
          {title}
        </h2>
        <div id={textId} className="mb-6 space-y-2 text-sm text-neutral-600">
          {children}
        </div>
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="h-11 border border-neutral-300 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={`h-11 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-white disabled:opacity-60 ${
              tone === "danger" ? "bg-red-700 hover:bg-red-800" : "bg-ink hover:bg-ink-3"
            }`}
          >
            {pending ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
