import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Previous / next links that keep the other URL filters
export default function Pagination({ page, pages, basePath, params = {} }) {
  if (pages <= 1) return null;

  const href = (p) => {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) if (value && key !== "page") search.set(key, value);
    if (p > 1) search.set("page", String(p));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  const link = "flex h-10 items-center gap-1 border border-line bg-white px-4 text-[11px] uppercase tracking-[0.2em] text-ink hover:border-ink";
  const off = "flex h-10 items-center gap-1 border border-line px-4 text-[11px] uppercase tracking-[0.2em] text-neutral-300";

  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-4">
      {page > 1 ? (
        <Link href={href(page - 1)} className={link} rel="prev">
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Previous
        </Link>
      ) : (
        <span className={off} aria-hidden="true">
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} /> Previous
        </span>
      )}
      <p className="text-xs text-neutral-500">
        Page {page} of {pages}
      </p>
      {page < pages ? (
        <Link href={href(page + 1)} className={link} rel="next">
          Next <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </Link>
      ) : (
        <span className={off} aria-hidden="true">
          Next <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.5} />
        </span>
      )}
    </nav>
  );
}
