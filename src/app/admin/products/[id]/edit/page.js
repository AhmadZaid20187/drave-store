import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import DeleteProductButton from "@/components/admin/DeleteProductButton";
import ProductForm from "@/components/admin/ProductForm";
import { getAdminProduct } from "@/lib/admin-products";
import { CATEGORIES, SIZES } from "@/lib/constants";
import { requireAdmin } from "@/lib/session";

// /admin/products/[id]/edit: the product form filled in, plus delete/hide.

export const metadata = { title: "Edit product" };

export default async function EditProductPage({ params, searchParams }) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}/edit`);
  const [product, query] = await Promise.all([getAdminProduct(id), searchParams]);
  if (!product) notFound();

  return (
    <div>
      <Link
        href="/admin/products"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        All products
      </Link>
      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">
          {product.isActive ? "Products" : "Products · Hidden"}
        </p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">{product.name}</h1>
        {product.orderCount > 0 && (
          <p className="mt-3 text-xs text-neutral-500">
            In {product.orderCount} {product.orderCount === 1 ? "order" : "orders"}
          </p>
        )}
      </header>

      {query?.created === "1" && (
        <p role="status" className="mb-6 border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Product created.{" "}
          {product.isActive ? "It's live in the store now." : "It's hidden until you tick “Show in the store”."}
        </p>
      )}

      <ProductForm product={product} categories={CATEGORIES} sizes={SIZES} />

      <section className="mt-10 max-w-sm border-t border-line pt-8">
        <h2 className="mb-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500">Danger zone</h2>
        <DeleteProductButton
          id={product.id}
          name={product.name}
          orderCount={product.orderCount}
          isActive={product.isActive}
        />
      </section>
    </div>
  );
}
