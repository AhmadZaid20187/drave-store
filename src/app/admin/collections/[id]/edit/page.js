import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ExternalLink } from "lucide-react";
import CollectionForm from "@/components/admin/CollectionForm";
import DeleteCollectionButton from "@/components/admin/DeleteCollectionButton";
import { getAdminCollection } from "@/lib/admin-collections";
import { requireAdmin } from "@/lib/session";

// /admin/collections/[id]/edit: the collection form filled in, plus delete.

export const metadata = { title: "Edit collection" };

export default async function EditCollectionPage({ params, searchParams }) {
  const { id } = await params;
  await requireAdmin(`/admin/collections/${id}/edit`);
  const [collection, query] = await Promise.all([getAdminCollection(id), searchParams]);
  if (!collection) notFound();

  return (
    <div>
      <Link
        href="/admin/collections"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        All collections
      </Link>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">
            {collection.isActive ? "Collections" : "Collections · Hidden"}
          </p>
          <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">{collection.name}</h1>
        </div>
        {collection.isActive && (
          <a
            href={`/collections/${collection.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 hover:text-ink"
          >
            View in store
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
          </a>
        )}
      </header>

      {query?.created === "1" && (
        <p role="status" className="mb-6 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Collection created.{" "}
          {collection.isActive ? "It's live in the store now." : "It's hidden until you tick “Show in the store”."}
        </p>
      )}

      <CollectionForm collection={collection} />

      <section className="mt-10 max-w-md border-t border-line pt-8">
        <h2 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500">Danger zone</h2>
        <DeleteCollectionButton id={collection.id} name={collection.name} productCount={collection.products.length} />
      </section>
    </div>
  );
}
