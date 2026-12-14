"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setCollectionFlagAction } from "@/app/admin/collections/actions";

// CollectionToggle: on/off switch for one collection flag (isActive or
// isFeatured) in the admin list. Flips at once, then saves on the server;
// goes back and shows the error if the save fails.

export default function CollectionToggle({ id, field, value, label, collectionName }) {
  const [pending, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(value);
  const [error, setError] = useState("");

  function toggle() {
    const next = !optimistic;
    setError("");
    startTransition(async () => {
      setOptimistic(next);
      const result = await setCollectionFlagAction(id, field, next);
      if (result?.error) setError(result.error);
    });
  }

  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-label={`${label}: ${collectionName}`}
        onClick={toggle}
        disabled={pending}
        className="group inline-flex items-center gap-2 disabled:opacity-60"
      >
        <span
          className={`relative h-5 w-9 rounded-full transition-colors duration-200 ${optimistic ? "bg-ink" : "bg-neutral-300"}`}
        >
          <span
            className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
              optimistic ? "translate-x-[18px]" : "translate-x-0.5"
            }`}
          />
        </span>
        <span className="text-[11px] uppercase tracking-[0.15em] text-neutral-600">{optimistic ? "On" : "Off"}</span>
      </button>
      {error && (
        <p role="alert" className="mt-1 max-w-[160px] text-[11px] text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
