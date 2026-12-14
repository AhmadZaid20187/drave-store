import Link from "next/link";
import AdminFilters from "@/components/admin/AdminFilters";
import Pagination from "@/components/admin/Pagination";
import { CUSTOMER_PAGE_SIZE, getAdminCustomers, parseCustomerFilters } from "@/lib/admin-customers";
import { formatDate, formatPrice } from "@/lib/format";
import { requireAdmin } from "@/lib/session";

// /admin/customers: customer accounts, newest first, with order count and
// total spent (from a MongoDB aggregation). Search by name or email.

export const metadata = { title: "Customers" };

export default async function AdminCustomersPage({ searchParams }) {
  await requireAdmin("/admin/customers");
  const filters = parseCustomerFilters(await searchParams);
  const { customers, total, page, pages } = await getAdminCustomers(filters);
  const from = total === 0 ? 0 : (page - 1) * CUSTOMER_PAGE_SIZE + 1;

  return (
    <div>
      <header className="mb-8">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Dashboard</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Customers</h1>
      </header>

      <AdminFilters basePath="/admin/customers" placeholder="Search by name or email" values={{ q: filters.q }} />

      <div className="mb-4 flex items-center justify-between text-xs text-neutral-500">
        <p>{total === 0 ? "No customers" : `${from}–${from + customers.length - 1} of ${total} customers`}</p>
        {filters.q && (
          <Link href="/admin/customers" className="uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
            Clear search
          </Link>
        )}
      </div>

      {customers.length === 0 ? (
        <p className="border border-line bg-white px-6 py-12 text-center text-sm text-neutral-500">
          {filters.q ? "No customers match this search." : "No customers yet."}
        </p>
      ) : (
        <>
          <div className="relative hidden overflow-x-auto border border-line bg-white md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-[10px] uppercase tracking-[0.2em] text-neutral-500">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-5 py-3 font-medium">Phone</th>
                  <th scope="col" className="px-5 py-3 font-medium">Joined</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Orders</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Spent</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="relative border-b border-line last:border-0 hover:bg-paper">
                    <td className="px-5 py-4">
                      <Link href={`/admin/customers/${c.id}`} className="font-medium text-ink after:absolute after:inset-0">
                        {c.name}
                      </Link>
                      <p className="text-xs text-neutral-500">{c.email}</p>
                    </td>
                    <td className="px-5 py-4 text-neutral-600">{c.phone ?? "—"}</td>
                    <td className="px-5 py-4 text-neutral-600">{formatDate(c.createdAt)}</td>
                    <td className="px-5 py-4 text-right">{c.orders}</td>
                    <td className="px-5 py-4 text-right text-ink">{formatPrice(c.spent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="space-y-3 md:hidden">
            {customers.map((c) => (
              <li key={c.id}>
                <Link href={`/admin/customers/${c.id}`} className="block border border-line bg-white p-4 text-sm">
                  <p className="font-medium text-ink">{c.name}</p>
                  <p className="break-all text-xs text-neutral-500">{c.email}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-line pt-3 text-xs text-neutral-500">
                    <span>
                      {c.orders} {c.orders === 1 ? "order" : "orders"} · joined {formatDate(c.createdAt)}
                    </span>
                    <span className="text-sm text-ink">{formatPrice(c.spent)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      <Pagination page={page} pages={pages} basePath="/admin/customers" params={filters} />
    </div>
  );
}
