import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import { formatCategory, formatPrice } from "@/lib/format";

// ProductsTable: the admin product list. A table on wide screens, cards on
// phones. Stock turns amber when a size/color is low and red when one is sold out.

function StockCell({ product }) {
  const tone =
    product.soldOut > 0 ? "text-red-700" : product.lowStock > 0 ? "text-amber-700" : "text-ink";
  return (
    <div>
      <p className={tone}>{product.totalStock}</p>
      {product.soldOut > 0 ? (
        <p className="text-[11px] text-red-700">{product.soldOut} sold out</p>
      ) : product.lowStock > 0 ? (
        <p className="text-[11px] text-amber-700">{product.lowStock} low</p>
      ) : null}
    </div>
  );
}

function Visibility({ active }) {
  return (
    <span
      className={`inline-block whitespace-nowrap px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] ${
        active ? "bg-emerald-50 text-emerald-800" : "bg-neutral-100 text-neutral-500"
      }`}
    >
      {active ? "Active" : "Hidden"}
    </span>
  );
}

// Homepage flags: "New" (New Arrivals) and a star (Bestsellers)
function Flags({ product }) {
  return (
    <span className="flex items-center gap-2">
      {product.isNewArrival && (
        <span className="bg-ink px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-[0.2em] text-white" title="New arrival">
          New
        </span>
      )}
      {product.isBestseller && (
        <Star className="h-4 w-4 fill-ink text-ink" strokeWidth={1.5} aria-label="Bestseller" />
      )}
    </span>
  );
}

function Thumb({ product, size }) {
  return (
    <div className={`relative shrink-0 overflow-hidden bg-neutral-100 ${size}`}>
      {product.image && <Image src={product.image} alt="" fill sizes="56px" className="object-cover" />}
    </div>
  );
}

function Price({ product }) {
  return (
    <>
      {formatPrice(product.price)}
      {product.compareAtPrice && (
        <span className="ml-1.5 text-xs text-neutral-400 line-through">{formatPrice(product.compareAtPrice)}</span>
      )}
    </>
  );
}

export default function ProductsTable({ products, emptyText }) {
  if (products.length === 0) {
    return <p className="border border-line bg-white px-6 py-12 text-center text-sm text-neutral-500">{emptyText}</p>;
  }

  return (
    <>
      <div className="relative hidden overflow-x-auto border border-line bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-[10px] uppercase tracking-[0.2em] text-neutral-500">
            <tr>
              <th scope="col" className="px-5 py-3 font-medium">Product</th>
              <th scope="col" className="px-5 py-3 font-medium">Category</th>
              <th scope="col" className="px-5 py-3 text-right font-medium">Price</th>
              <th scope="col" className="px-5 py-3 font-medium">Stock</th>
              <th scope="col" className="px-5 py-3 font-medium">Status</th>
              <th scope="col" className="px-5 py-3 font-medium">
                <span className="sr-only">Homepage</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className={`relative border-b border-line last:border-0 hover:bg-paper ${
                  product.isActive ? "" : "text-neutral-500"
                }`}
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-4">
                    <Thumb product={product} size="h-14 w-11" />
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${product.id}/edit`}
                        className="font-medium text-ink after:absolute after:inset-0"
                      >
                        {product.name}
                      </Link>
                      <p className="truncate text-xs text-neutral-500">/{product.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">{formatCategory(product.category)}</td>
                <td className="whitespace-nowrap px-5 py-3 text-right">
                  <Price product={product} />
                </td>
                <td className="px-5 py-3">
                  <StockCell product={product} />
                </td>
                <td className="px-5 py-3">
                  <Visibility active={product.isActive} />
                </td>
                <td className="px-5 py-3">
                  <Flags product={product} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="space-y-3 md:hidden">
        {products.map((product) => (
          <li key={product.id}>
            <Link
              href={`/admin/products/${product.id}/edit`}
              className="flex gap-4 border border-line bg-white p-3 text-sm"
            >
              <Thumb product={product} size="h-20 w-16" />
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-start justify-between gap-2">
                  <p className="font-medium text-ink">
                    {product.name}
                    <span className="ml-1.5 inline-flex align-middle">
                      <Flags product={product} />
                    </span>
                  </p>
                  <Visibility active={product.isActive} />
                </div>
                <p className="text-xs text-neutral-500">{formatCategory(product.category)}</p>
                <div className="mt-2 flex items-end justify-between">
                  <p>
                    <Price product={product} />
                  </p>
                  <div className="text-right text-xs">
                    <StockCell product={product} />
                  </div>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
