"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { formatCategory } from "@/lib/format";

// ShopFilters: search box, category buttons and sort select for /shop.
// It only changes the URL; the server page reads the URL and loads products.
// Categories and sort add a history entry (back button undoes them);
// typing in search replaces the entry so the history isn't flooded.

const SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

const SEARCH_DELAY = 400; // ms after the last keystroke

export default function ShopFilters({ categories, q, category, sort }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [text, setText] = useState(q);
  const [lastQ, setLastQ] = useState(q);

  // When the URL's q changes from outside (back button, "Clear filters"),
  // show it in the box
  if (q !== lastQ) {
    setLastQ(q);
    setText(q);
  }

  function navigate(changes, { replace = false } = {}) {
    const next = { q, category, sort, ...changes };
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.category) params.set("category", next.category);
    if (next.sort && next.sort !== "newest") params.set("sort", next.sort);

    const query = params.toString();
    const url = query ? `/shop?${query}` : "/shop";

    startTransition(() => {
      if (replace) router.replace(url, { scroll: false });
      else router.push(url, { scroll: false });
    });
  }

  // Search a moment after the user stops typing
  useEffect(() => {
    const value = text.trim();
    if (value === q) return;

    const timer = setTimeout(() => navigate({ q: value }, { replace: true }), SEARCH_DELAY);
    return () => clearTimeout(timer);
    // navigate is rebuilt every render; text and q are what matter here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, q]);

  const chip = (active) =>
    `whitespace-nowrap border px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] transition-colors duration-300 ${
      active
        ? "border-ink bg-ink text-white"
        : "border-line bg-white text-neutral-600 hover:border-ink hover:text-ink"
    }`;

  return (
    <div className="mb-6 space-y-5 border-b border-line pb-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            navigate({ q: text.trim() }, { replace: true });
          }}
          className="flex w-full items-center border-b border-neutral-300 focus-within:border-ink md:max-w-sm"
        >
          <Search className="h-4 w-4 shrink-0 text-neutral-400" strokeWidth={1.5} aria-hidden="true" />
          <label htmlFor="shop-search" className="sr-only">
            Search products
          </label>
          <input
            id="shop-search"
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Search products"
            maxLength={60}
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-ink placeholder:text-neutral-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              onClick={() => {
                setText("");
                navigate({ q: "" }, { replace: true });
              }}
              aria-label="Clear search"
              className="p-1 text-neutral-400 hover:text-ink"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </form>

        <div className="flex items-center gap-3">
          <span
            className={`text-[10px] uppercase tracking-[0.2em] text-neutral-400 transition-opacity ${
              isPending ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={!isPending}
          >
            Updating…
          </span>
          <label htmlFor="shop-sort" className="text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            Sort
          </label>
          <select
            id="shop-sort"
            value={sort}
            onChange={(event) => navigate({ sort: event.target.value })}
            className="border border-line bg-white px-3 py-2 text-xs text-ink focus:border-ink focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category buttons scroll sideways on small screens */}
      <div className="scrollbar-none -mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
        <ul className="flex gap-2" aria-label="Categories">
          <li>
            <button
              type="button"
              onClick={() => navigate({ category: "" })}
              aria-pressed={!category}
              className={chip(!category)}
            >
              All
            </button>
          </li>
          {categories.map((slug) => (
            <li key={slug}>
              <button
                type="button"
                onClick={() => navigate({ category: slug })}
                aria-pressed={category === slug}
                className={chip(category === slug)}
              >
                {formatCategory(slug)}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
