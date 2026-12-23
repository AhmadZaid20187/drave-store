import Link from "next/link";

// Shown when no order was selected, or none of them exists
export default function InvoicesNotFound() {
  return (
    <div className="border border-line bg-white px-6 py-16 text-center">
      <h1 className="mb-3 font-serif text-3xl font-medium text-ink">Nothing to print</h1>
      <p className="mb-8 text-sm text-neutral-500">Go back to the orders and tick the ones you want to print.</p>
      <Link
        href="/admin/orders"
        className="inline-flex h-12 items-center bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
      >
        All orders
      </Link>
    </div>
  );
}
