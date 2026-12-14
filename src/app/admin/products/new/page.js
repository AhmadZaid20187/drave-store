import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import ProductForm from "@/components/admin/ProductForm";
import { CATEGORIES, SIZES } from "@/lib/constants";
import { requireAdmin } from "@/lib/session";

// /admin/products/new: empty product form

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireAdmin("/admin/products/new");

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
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Products</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">New product</h1>
      </header>
      <ProductForm product={null} categories={CATEGORIES} sizes={SIZES} />
    </div>
  );
}
