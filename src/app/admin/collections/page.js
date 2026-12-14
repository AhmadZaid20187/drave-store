import Link from "next/link";
import { Plus } from "lucide-react";
import CollectionsTable from "@/components/admin/CollectionsTable";
import { getAdminCollections } from "@/lib/admin-collections";
import { requireAdmin } from "@/lib/session";

// /admin/collections: every collection, hidden ones included, in store order.
// Active and Featured switch straight from the list.

export const metadata = { title: "Collections" };

export default async function AdminCollectionsPage({ searchParams }) {
  await requireAdmin("/admin/collections");
  const [collections, query] = await Promise.all([getAdminCollections(), searchParams]);
  const featured = collections.filter((c) => c.isActive && c.isFeatured).length;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
          <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Collections</h1>
        </div>
        <Link
          href="/admin/collections/new"
          className="inline-flex h-11 items-center gap-2 bg-ink px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          Add collection
        </Link>
      </header>

      {query?.deleted === "1" && (
        <p role="status" className="mb-6 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Collection deleted. Its products are still in the shop.
        </p>
      )}

      <p className="mb-4 text-xs text-neutral-500">
        {collections.length} {collections.length === 1 ? "collection" : "collections"} · The homepage shows the first 3
        featured ones ({featured} featured now). # is the position on /collections.
      </p>

      <CollectionsTable collections={collections} />
    </div>
  );
}
