import Image from "next/image";
import Link from "next/link";
import { ExternalLink, Pencil } from "lucide-react";
import CollectionToggle from "@/components/admin/CollectionToggle";

// CollectionsTable: the admin collection list. A table on wide screens, cards
// on phones. "Active" shows it in the store, "Featured" on the homepage too.

function Thumb({ src }) {
  return (
    <div className="relative h-12 w-20 shrink-0 overflow-hidden bg-neutral-100">
      {src && <Image src={src} alt="" fill sizes="80px" className="object-cover" />}
    </div>
  );
}

function Count({ c }) {
  const hidden = c.productCount - c.activeCount;
  return (
    <span>
      {c.productCount} {c.productCount === 1 ? "product" : "products"}
      {hidden > 0 && <span className="block text-[11px] text-amber-700">{hidden} hidden in store</span>}
    </span>
  );
}

function Links({ c }) {
  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/admin/collections/${c.id}/edit`}
        className="inline-flex h-9 items-center gap-1.5 px-2 text-[11px] uppercase tracking-[0.15em] text-ink hover:underline"
      >
        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
        Edit
      </Link>
      {c.isActive && (
        <a
          href={`/collections/${c.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`View ${c.name} in the store (new tab)`}
          className="inline-flex h-9 w-9 items-center justify-center text-neutral-500 hover:text-ink"
        >
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.5} />
        </a>
      )}
    </div>
  );
}

export default function CollectionsTable({ collections }) {
  if (collections.length === 0) {
    return (
      <p className="border border-line bg-white px-6 py-12 text-center text-sm text-neutral-500">
        No collections yet. Add your first one.
      </p>
    );
  }

  return (
    <>
      <div className="hidden overflow-x-auto border border-line bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            <tr>
              <th className="px-4 py-3 font-medium">#</th>
              <th className="px-4 py-3 font-medium">Collection</th>
              <th className="px-4 py-3 font-medium">Products</th>
              <th className="px-4 py-3 font-medium">Active</th>
              <th className="px-4 py-3 font-medium">Featured</th>
              <th className="px-4 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {collections.map((c) => (
              <tr key={c.id} className="align-middle">
                <td className="px-4 py-3 text-neutral-500">{c.sortOrder}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Thumb src={c.bannerImage} />
                    <div>
                      <Link href={`/admin/collections/${c.id}/edit`} className="font-medium text-ink hover:underline">
                        {c.name}
                      </Link>
                      <p className="text-xs text-neutral-500">/collections/{c.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-neutral-700">
                  <Count c={c} />
                </td>
                <td className="px-4 py-3">
                  <CollectionToggle id={c.id} field="isActive" value={c.isActive} label="Active" collectionName={c.name} />
                </td>
                <td className="px-4 py-3">
                  <CollectionToggle id={c.id} field="isFeatured" value={c.isFeatured} label="Featured" collectionName={c.name} />
                </td>
                <td className="px-4 py-3">
                  <Links c={c} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {collections.map((c) => (
          <li key={c.id} className="border border-line bg-white p-4">
            <div className="mb-4 flex items-center gap-3">
              <Thumb src={c.bannerImage} />
              <div className="min-w-0">
                <Link href={`/admin/collections/${c.id}/edit`} className="font-medium text-ink hover:underline">
                  {c.name}
                </Link>
                <p className="text-xs text-neutral-500">
                  <Count c={c} />
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-neutral-500">Active</p>
                <CollectionToggle id={c.id} field="isActive" value={c.isActive} label="Active" collectionName={c.name} />
              </div>
              <div>
                <p className="mb-1 text-[10px] uppercase tracking-[0.2em] text-neutral-500">Featured</p>
                <CollectionToggle id={c.id} field="isFeatured" value={c.isFeatured} label="Featured" collectionName={c.name} />
              </div>
              <Links c={c} />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
