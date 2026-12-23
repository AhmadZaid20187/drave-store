import Link from "next/link";
import { ArrowRight, LogOut } from "lucide-react";
import OrderRow from "@/components/account/OrderRow";
import SignOutButton from "@/components/auth/SignOutButton";
import { getUserOrders } from "@/lib/orders";
import { getProfile } from "@/lib/profile";
import { requireUser } from "@/lib/session";

// /account: overview. Latest orders, default address and profile at a glance.
// Phones also get Sign out at the bottom (on desktop it's in the sidebar).

export const metadata = { title: "Overview" };

const label = "text-[11px] uppercase tracking-[0.2em] text-neutral-500";

export default async function AccountOverviewPage() {
  const user = await requireUser("/account");
  const [orders, profile] = await Promise.all([getUserOrders(user.id, { limit: 3 }), getProfile(user.id)]);
  const address = profile.addresses[0];

  return (
    <div>
      <header className="mb-10">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">My account</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Hello, {user.name}</h1>
      </header>

      <section className="mb-12">
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className={label}>Latest orders</h2>
          {orders.length > 0 && (
            <Link href="/account/orders" className="text-[11px] uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
              View all
            </Link>
          )}
        </div>
        {orders.length > 0 ? (
          <ul className="border-t border-line">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        ) : (
          <div className="border border-line bg-white p-8 text-center">
            <p className="mb-4 text-sm text-neutral-500">You haven&apos;t placed any orders yet.</p>
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-ink underline underline-offset-4"
            >
              Start shopping <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        )}
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="border border-line bg-white p-6">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className={label}>Default address</h2>
            <Link href="/account/addresses" className="text-[11px] uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
              Manage
            </Link>
          </div>
          {address ? (
            <div className="text-sm">
              <p className="text-ink">{address.fullName}</p>
              <p className="text-neutral-500">
                {address.address}, {address.area}, {address.district}
              </p>
              <p className="text-neutral-500">{address.phone}</p>
            </div>
          ) : (
            <p className="text-sm text-neutral-500">No saved address yet.</p>
          )}
        </section>

        <section className="border border-line bg-white p-6">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className={label}>Profile</h2>
            <Link href="/account/profile" className="text-[11px] uppercase tracking-[0.2em] text-ink underline-offset-4 hover:underline">
              Edit
            </Link>
          </div>
          <div className="text-sm">
            <p className="text-ink">{user.name}</p>
            <p className="break-all text-neutral-500">{user.email}</p>
            <p className="text-neutral-500">{profile.phone || "No phone number"}</p>
          </div>
        </section>
      </div>

      <SignOutButton className="mt-6 flex h-12 w-full items-center justify-center gap-2 border border-line bg-white text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink disabled:opacity-60 lg:hidden">
        <LogOut className="h-4 w-4" strokeWidth={1.5} />
        Sign out
      </SignOutButton>
    </div>
  );
}
