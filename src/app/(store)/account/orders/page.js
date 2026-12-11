import Link from "next/link";
import { ArrowRight, Package } from "lucide-react";
import OrderRow from "@/components/account/OrderRow";
import { getUserOrders } from "@/lib/orders";
import { requireUser } from "@/lib/session";

// /account/orders: all of the signed-in user's orders, newest first.

export const metadata = { title: "Orders" };

export default async function AccountOrdersPage() {
  const user = await requireUser("/account/orders");
  const orders = await getUserOrders(user.id);

  return (
    <div>
      <header className="mb-10">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">My account</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Orders</h1>
      </header>

      {orders.length > 0 ? (
        <ul className="border-t border-line">
          {orders.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center border border-line bg-white px-6 py-16 text-center">
          <Package className="mb-4 h-10 w-10 text-neutral-300" strokeWidth={1} />
          <p className="mb-2 font-serif text-2xl text-ink">No orders yet</p>
          <p className="mb-6 text-sm text-neutral-500">When you place an order, it will show here.</p>
          <Link
            href="/shop"
            className="inline-flex items-center gap-3 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
          >
            Shop now <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
          </Link>
        </div>
      )}
    </div>
  );
}
