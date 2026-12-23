import Link from "next/link";
import { History } from "lucide-react";
import AdminFilters from "@/components/admin/AdminFilters";
import OrderSelection from "@/components/admin/OrderSelection";
import OrdersTable from "@/components/admin/OrdersTable";
import Pagination from "@/components/admin/Pagination";
import { ADMIN_PAGE_SIZE, getAdminOrders, parseOrderFilters } from "@/lib/admin-orders";
import { ORDER_STATUSES } from "@/lib/constants";
import { STATUS_LABELS } from "@/lib/order-status";
import { requireAdmin } from "@/lib/session";

// /admin/orders: every order, newest first. Status, search and page live in
// the URL (?status=pending&q=0171&page=2), so filtered views can be shared.
// Ticked orders can be printed together (/admin/orders/invoices).

export const metadata = { title: "Orders" };

export default async function AdminOrdersPage({ searchParams }) {
  await requireAdmin("/admin/orders");
  const filters = parseOrderFilters(await searchParams);
  const { orders, total, page, pages } = await getAdminOrders(filters);
  const filtered = Boolean(filters.status || filters.q);
  const from = total === 0 ? 0 : (page - 1) * ADMIN_PAGE_SIZE + 1;

  return (
    <div>
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
          <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Orders</h1>
        </div>
        <Link
          href="/admin/orders/activity"
          className="inline-flex h-11 items-center gap-2 border border-line bg-white px-5 text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink"
        >
          <History className="h-4 w-4" strokeWidth={1.5} />
          Activity log
        </Link>
      </header>

      <AdminFilters
        basePath="/admin/orders"
        placeholder="Order number or phone"
        values={{ q: filters.q, status: filters.status }}
        selects={[
          {
            name: "status",
            label: "Status",
            allLabel: "All statuses",
            options: ORDER_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
          },
        ]}
      />

      <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
        <p>
          {total === 0
            ? "No orders"
            : `${from}–${from + orders.length - 1} of ${total}${
                filters.status ? ` ${STATUS_LABELS[filters.status].toLowerCase()}` : ""
              } orders`}
        </p>
        {filtered && (
          <Link href="/admin/orders" className="uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
            Clear filters
          </Link>
        )}
      </div>

      {orders.length > 0 ? (
        // The key clears the ticks when a filter or page shows other orders
        <OrderSelection key={orders.map((order) => order.id).join()} total={orders.length}>
          <OrdersTable orders={orders} selectable />
        </OrderSelection>
      ) : (
        <OrdersTable orders={orders} emptyText={filtered ? "No orders match these filters." : "No orders yet."} />
      )}
      <Pagination page={page} pages={pages} basePath="/admin/orders" params={{ status: filters.status, q: filters.q }} />
    </div>
  );
}
