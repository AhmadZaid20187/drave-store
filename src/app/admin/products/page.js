import Link from "next/link";
import { Plus } from "lucide-react";
import AdminFilters from "@/components/admin/AdminFilters";
import Pagination from "@/components/admin/Pagination";
import ProductsTable from "@/components/admin/ProductsTable";
import { PRODUCT_PAGE_SIZE, getAdminProducts, parseProductFilters } from "@/lib/admin-products";
import { CATEGORIES } from "@/lib/constants";
import { formatCategory } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

// /admin/products: every product, hidden ones included. Search, category,
// visibility and page live in the URL (?q=hoodie&category=hoodies&status=hidden).

export const metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }) {
  await requireAdmin("/admin/products");
  const filters = parseProductFilters(await searchParams);
  const { products, total, page, pages } = await getAdminProducts(filters);
  const filtered = Boolean(filters.q || filters.category || filters.status);
  const from = total === 0 ? 0 : (page - 1) * PRODUCT_PAGE_SIZE + 1;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
          <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Products</h1>
        </div>
        <Link
          href="/admin/products/new"
          className="inline-flex h-11 items-center gap-2 bg-ink px-6 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          Add product
        </Link>
      </header>

      <AdminFilters
        basePath="/admin/products"
        placeholder="Search by name"
        values={{ q: filters.q, category: filters.category, status: filters.status }}
        selects={[
          {
            name: "category",
            label: "Category",
            allLabel: "All categories",
            options: CATEGORIES.map((c) => ({ value: c, label: formatCategory(c) })),
          },
          {
            name: "status",
            label: "Visibility",
            allLabel: "Active and hidden",
            options: [
              { value: "active", label: "Active" },
              { value: "hidden", label: "Hidden" },
            ],
          },
        ]}
      />

      <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
        <p>{total === 0 ? "No products" : `${from}–${from + products.length - 1} of ${total} products`}</p>
        {filtered && (
          <Link href="/admin/products" className="uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
            Clear filters
          </Link>
        )}
      </div>

      <ProductsTable
        products={products}
        emptyText={filtered ? "No products match these filters." : "No products yet. Add your first one."}
      />
      <Pagination page={page} pages={pages} basePath="/admin/products" params={filters} />
    </div>
  );
}
