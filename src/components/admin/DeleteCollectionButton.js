"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCollectionAction } from "@/app/admin/collections/actions";
import ConfirmDialog from "@/components/admin/ConfirmDialog";

// DeleteCollectionButton: opens a confirm modal, then deletes the collection.
// Its products are not touched; they stay in the store and in other collections.

export default function DeleteCollectionButton({ id, name, productCount }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const close = useCallback(() => setOpen(false), []);

  function confirm() {
    setError("");
    startTransition(async () => {
      const result = await deleteCollectionAction(id);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.push("/admin/collections?deleted=1");
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        className="inline-flex h-11 items-center gap-2 border border-red-300 px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-red-700 transition-colors hover:bg-red-50"
      >
        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
        Delete collection
      </button>

      <ConfirmDialog
        open={open}
        title="Delete this collection?"
        confirmLabel="Delete"
        tone="danger"
        pending={pending}
        error={error}
        onConfirm={confirm}
        onClose={close}
      >
        <p>
          <strong className="font-medium text-ink">{name}</strong> will be removed from the store, and its page will
          show “not found”. This can’t be undone.
        </p>
        <p>
          Its {productCount} {productCount === 1 ? "product stays" : "products stay"} in the shop. Only the collection is
          deleted.
        </p>
      </ConfirmDialog>
    </>
  );
}
