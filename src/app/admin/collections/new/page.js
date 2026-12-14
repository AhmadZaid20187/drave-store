import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import CollectionForm from "@/components/admin/CollectionForm";
import { getNextSortOrder } from "@/lib/admin-collections";
import { requireAdmin } from "@/lib/session";

// /admin/collections/new: empty collection form (goes to the end of the list)

export const metadata = { title: "New collection" };

export default async function NewCollectionPage() {
  await requireAdmin("/admin/collections/new");
  const nextSortOrder = await getNextSortOrder();

  return (
    <div>
      <Link
        href="/admin/collections"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        All collections
      </Link>
      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Collections</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">New collection</h1>
      </header>
      <CollectionForm collection={null} nextSortOrder={nextSortOrder} />
    </div>
  );
}
