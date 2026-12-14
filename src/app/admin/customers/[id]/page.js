import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import OrdersTable from "@/components/admin/OrdersTable";
import StatCard from "@/components/admin/StatCard";
import { getAdminCustomer } from "@/lib/admin-customers";
import { formatDate, formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

// /admin/customers/[id]: one customer's details, orders and saved addresses

export const metadata = { title: "Customer" };

const label = "mb-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500";

export default async function AdminCustomerPage({ params }) {
  const { id } = await params;
  await requireAdmin(`/admin/customers/${id}`);
  const customer = await getAdminCustomer(id);
  if (!customer) notFound();

  return (
    <div>
      <Link
        href="/admin/customers"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        All customers
      </Link>

      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">
          {customer.role === "superadmin" ? "Super admin account" : customer.role === "admin" ? "Admin account" : "Customer"} · joined {formatDate(customer.createdAt)}
        </p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">{customer.name}</h1>
        <p className="mt-2 break-all text-sm text-neutral-500">
          <a href={`mailto:${customer.email}`} className="hover:text-ink">
            {customer.email}
          </a>
          {customer.phone && (
            <>
              {" · "}
              <a href={`tel:${customer.phone}`} className="hover:text-ink">
                {customer.phone}
              </a>
            </>
          )}
        </p>
      </header>

      <section aria-label="Totals" className="mb-10 grid grid-cols-2 gap-3 sm:max-w-md sm:gap-4">
        <StatCard label="Orders" value={customer.orderCount} />
        <StatCard label="Total spent" value={formatPrice(customer.spent)} hint="Cancelled orders left out" />
      </section>

      <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1fr_320px]">
        <section className="min-w-0">
          <h2 className={label}>Orders</h2>
          <OrdersTable orders={customer.orders} emptyText="This customer hasn't ordered yet." />
          {customer.orderCount > customer.orders.length && (
            <p className="mt-3 text-xs text-neutral-500">Showing the newest {customer.orders.length} orders.</p>
          )}
        </section>

        <section>
          <h2 className={label}>Saved addresses</h2>
          {customer.addresses.length > 0 ? (
            <ul className="space-y-3">
              {customer.addresses.map((a) => (
                <li key={a.id} className={`border bg-white p-4 text-sm ${a.isDefault ? "border-ink" : "border-line"}`}>
                  <div className="mb-1 flex items-start justify-between gap-2">
                    <p className="text-ink">{a.fullName}</p>
                    {a.isDefault && (
                      <span className="bg-bone px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-ink">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-neutral-500">{a.address}</p>
                  <p className="text-neutral-500">
                    {a.area}, {a.district}
                  </p>
                  <p className="text-neutral-500">{a.phone}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-line bg-white px-4 py-6 text-sm text-neutral-500">No saved addresses.</p>
          )}
        </section>
      </div>
    </div>
  );
}
