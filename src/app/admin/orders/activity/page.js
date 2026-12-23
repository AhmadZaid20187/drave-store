import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import AdminFilters from "@/components/admin/AdminFilters";
import Pagination from "@/components/admin/Pagination";
import StatusBadge from "@/components/admin/StatusBadge";
import { getOrderActivity, parseOrderActivityFilters } from "@/lib/admin-orders";
import { ORDER_STATUSES } from "@/lib/constants";
import { formatDateTime } from "@/lib/format";
import { HISTORY_VERBS, STATUS_LABELS } from "@/lib/order-status";
import { requireAdmin } from "@/lib/session";

// /admin/orders/activity: who placed, confirmed, shipped, delivered or
// cancelled each order, newest first. Filters live in the URL.

export const metadata = { title: "Order activity" };

const BASE = "/admin/orders/activity";

function Person({ by }) {
  if (!by) return <span className="text-neutral-500">Someone (not recorded)</span>;
  return (
    <>
      <span className="mr-2 inline-block border border-line bg-paper px-1.5 py-0.5 text-[10px] uppercase tracking-[0.15em] text-neutral-600">
        {by.role === "admin" ? "Admin" : "Customer"}
      </span>
      <span className="font-medium text-ink">{by.name || "No name"}</span>
      {by.email && <span className="break-all text-neutral-500"> ({by.email})</span>}
    </>
  );
}

export default async function OrderActivityPage({ searchParams }) {
  await requireAdmin(BASE);
  const filters = parseOrderActivityFilters(await searchParams);
  const { entries, total, page, pages } = await getOrderActivity(filters);
  const values = { q: filters.q, status: filters.status, by: filters.by };
  const filtered = Boolean(filters.q || filters.status || filters.by);

  return (
    <div>
      <Link
        href="/admin/orders"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        All orders
      </Link>

      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Orders</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Activity log</h1>
      </header>

      <AdminFilters
        basePath={BASE}
        placeholder="Order number or person's name"
        values={values}
        selects={[
          {
            name: "status",
            label: "Change",
            allLabel: "All changes",
            options: ORDER_STATUSES.map((s) => ({ value: s, label: s === "pending" ? "Placed" : STATUS_LABELS[s] })),
          },
          {
            name: "by",
            label: "Made by",
            allLabel: "Everyone",
            options: [
              { value: "admin", label: "Admins" },
              { value: "customer", label: "Customers" },
            ],
          },
        ]}
      />

      <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
        <p>{`${total} ${total === 1 ? "change" : "changes"}, newest first`}</p>
        {filtered && (
          <Link href={BASE} className="uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
            Clear filters
          </Link>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="border border-line bg-white px-6 py-12 text-center text-sm text-neutral-500">
          {filtered ? "No changes match these filters." : "No order activity yet."}
        </p>
      ) : (
        <ol className="divide-y divide-line border border-line bg-white">
          {entries.map((entry, i) => (
            <li
              key={`${entry.orderId}-${entry.status}-${i}`}
              className="flex flex-col gap-2 px-5 py-4 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-6"
            >
              <p className="min-w-0 leading-relaxed text-neutral-600">
                <Person by={entry.by} /> {HISTORY_VERBS[entry.status] ?? entry.status}{" "}
                <Link
                  href={`/admin/orders/${entry.orderId}`}
                  className="whitespace-nowrap font-medium text-ink underline underline-offset-4 hover:opacity-60"
                >
                  {entry.orderNumber}
                </Link>
              </p>
              <div className="flex shrink-0 items-center gap-4">
                <StatusBadge status={entry.status} />
                <time dateTime={new Date(entry.at).toISOString()} className="text-xs text-neutral-500">
                  {formatDateTime(entry.at)}
                </time>
              </div>
            </li>
          ))}
        </ol>
      )}

      <Pagination page={page} pages={pages} basePath={BASE} params={values} />
    </div>
  );
}
