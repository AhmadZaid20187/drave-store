import Link from "next/link";
import { ChevronLeft } from "lucide-react";

// Shown for an order id that doesn't exist
export default function AdminOrderNotFound() {
  return (
    <div className="border border-line bg-white px-6 py-16 text-center">
      <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Error 404</p>
      <h1 className="mb-3 font-serif text-3xl font-medium text-ink">Order not found</h1>
      <p className="mb-8 text-sm text-neutral-500">There is no order with this id.</p>
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-2 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white hover:bg-ink-3"
      >
        <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
        All orders
      </Link>
    </div>
  );
}
