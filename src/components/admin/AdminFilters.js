"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";

// AdminFilters: search box plus optional selects for admin lists (orders,
// products, customers). It only changes the URL; the server page filters.
// Any change goes back to page 1.
//
// selects: [{ name: "status", label: "Status", allLabel: "All statuses",
//             options: [{ value, label }] }]
// values:  the current URL values, e.g. { q: "0171", status: "pending" }

const SEARCH_DELAY = 400;

export default function AdminFilters({ basePath, placeholder, values, selects = [] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const q = values.q ?? "";
  const [text, setText] = useState(q);
  const [lastQ, setLastQ] = useState(q);

  // Back button or "Clear filters" changed the URL: show it in the box
  if (q !== lastQ) {
    setLastQ(q);
    setText(q);
  }

  function navigate(changes, { replace = false } = {}) {
    const next = { ...values, ...changes };
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(next)) {
      if (value && key !== "page") params.set(key, value);
    }
    const query = params.toString();
    const url = query ? `${basePath}?${query}` : basePath;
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
        <label htmlFor={`${basePath}-search`} className="sr-only">
          {placeholder}
        </label>
        <input
          id={`${basePath}-search`}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={placeholder}
          maxLength={60}
          className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400 [&::-webkit-search-cancel-button]:hidden"
        />
        {text && (
          <button type="button" onClick={() => setText("")} aria-label="Clear search" className="text-neutral-400 hover:text-ink">
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </form>

      {selects.map((select) => (
        <div key={select.name}>
          <label htmlFor={`${basePath}-${select.name}`} className="sr-only">
            {select.label}
          </label>
          <select
            id={`${basePath}-${select.name}`}
            value={values[select.name] ?? ""}
            onChange={(event) => navigate({ [select.name]: event.target.value })}
            className="h-11 w-full border border-line bg-white px-3 text-sm text-ink outline-none focus:border-ink sm:w-44"
          >
            <option value="">{select.allLabel}</option>
            {select.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}

      {isPending && <span className="text-xs text-neutral-400">Loading…</span>}
    </div>
  );
}
