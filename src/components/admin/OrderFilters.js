"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { ORDER_STATUSES } from "@/lib/constants";
import { STATUS_LABELS } from "@/lib/order-status";

// OrderFilters: status select and search (order number or phone) for
// /admin/orders. It only changes the URL; the server page does the filtering.
// Any change goes back to page 1.

const SEARCH_DELAY = 400;

export default function OrderFilters({ status, q }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState(q);
  const [lastQ, setLastQ] = useState(q);

  // Back button or "clear" changed the URL: show it in the box
  if (q !== lastQ) {
    setLastQ(q);
    setText(q);
  }

  function navigate(changes, { replace = false } = {}) {
    const next = { status, q, ...changes };
    const params = new URLSearchParams();
    if (next.status) params.set("status", next.status);
    if (next.q) params.set("q", next.q);
    const query = params.toString();
    const url = query ? `/admin/orders?${query}` : "/admin/orders";
    startTransition(() => (replace ? router.replace(url) : router.push(url)));
  }

  useEffect(() => {
    const value = text.trim();
    if (value === q) return;
    const timer = setTimeout(() => navigate({ q: value }, { replace: true }), SEARCH_DELAY);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, q]);

  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center" aria-busy={isPending}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          navigate({ q: text.trim() }, { replace: true });
        }}
        className="flex h-11 w-full items-center gap-2 border border-line bg-white px-3 focus-within:border-ink sm:flex-1"
      >
        <Search className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.5} aria-hidden="true" />
        <label htmlFor="order-search" className="sr-only">
          Search by order number or phone
        </label>
        <input
          id="order-search"
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Order number or phone"
          maxLength={40}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button type="button" onClick={() => setText("")} aria-label="Clear search" className="text-neutral-400 hover:text-ink">
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </form>

      <label htmlFor="order-status" className="sr-only">
        Status
      </label>
      <select
        id="order-status"
        value={status}
        onChange={(event) => navigate({ status: event.target.value })}
        className="h-11 border border-line bg-white px-3 text-sm text-ink outline-none focus:border-ink sm:w-48"
      >
        <option value="">All statuses</option>
        {ORDER_STATUSES.map((s) => (
          <option key={s} value={s}>
            {STATUS_LABELS[s]}
          </option>
        ))}
      </select>

      {isPending && <span className="text-xs text-neutral-400">Loading…</span>}
    </div>
  );
}
