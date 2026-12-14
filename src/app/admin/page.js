import Link from "next/link";
import { AlertTriangle, Clock, ShoppingBag, Users, Wallet } from "lucide-react";
import OrdersTable from "@/components/admin/OrdersTable";
import SalesChart from "@/components/admin/SalesChart";
import StatCard from "@/components/admin/StatCard";
import { LOW_STOCK_LIMIT, getDashboardStats } from "@/lib/admin-orders";
import { formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

// /admin: overview. Totals, last 30 days of sales, latest orders and low stock.
// All numbers come from MongoDB aggregations in getDashboardStats().

// "absolute": a layout's title template only applies to pages below it
export const metadata = { title: { absolute: "Overview | DRAVE Admin" } };

const label = "text-[10px] uppercase tracking-[0.2em] text-neutral-500";

export default async function AdminOverviewPage() {
  await requireAdmin("/admin");
  const stats = await getDashboardStats();

  return (
    <div>
      <header className="mb-10">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Overview</h1>
      </header>

      <section aria-label="Totals" className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatPrice(stats.revenue)}
          hint={`${stats.paidOrders} orders, cancelled left out`}
          icon={Wallet}
        />
        <StatCard label="Orders today" value={stats.ordersToday} hint="Since midnight, Dhaka time" icon={ShoppingBag} />
        <StatCard
          label="Pending"
          value={stats.pendingOrders}
          hint={
            stats.pendingOrders > 0 ? (
              <Link href="/admin/orders?status=pending" className="underline underline-offset-4 hover:text-ink">
                Waiting to be confirmed
              </Link>
            ) : (
              "Nothing waiting"
            )
          }
          icon={Clock}
        />
        <StatCard label="Customers" value={stats.customers} hint="Accounts, admins left out" icon={Users} />
      </section>

      <section className="mb-10 border border-line bg-white p-5 sm:p-6">
        <SalesChart sales={stats.sales} />
      </section>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1fr_320px]">
        <section className="min-w-0">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className={label}>Latest orders</h2>
            <Link href="/admin/orders" className="text-[11px] uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
              All orders
            </Link>
          </div>
          <OrdersTable orders={stats.latestOrders} />
        </section>

        <section>
          <h2 className={`${label} mb-4 flex items-center gap-2`}>
            <AlertTriangle className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />
            Low stock ({LOW_STOCK_LIMIT} or less)
          </h2>
          {stats.lowStock.length > 0 ? (
            <ul className="border border-line bg-white">
              {stats.lowStock.map((item) => (
                <li
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 text-sm last:border-0"
                >
                  <div className="min-w-0">
                    <Link href={`/products/${item.slug}`} className="block truncate text-ink hover:opacity-60">
                      {item.name}
                    </Link>
                    <p className="text-xs text-neutral-500">
                      {item.color} / {item.size}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] ${
                      item.stock === 0 ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800"
                    }`}
                  >
                    {item.stock === 0 ? "Sold out" : `${item.stock} left`}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-line bg-white px-4 py-6 text-sm text-neutral-500">Everything is well stocked.</p>
          )}
        </section>
      </div>
    </div>
  );
}
