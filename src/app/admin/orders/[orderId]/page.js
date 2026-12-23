import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, FileText, Package } from "lucide-react";
import StatusBadge from "@/components/admin/StatusBadge";
import StatusUpdater from "@/components/admin/StatusUpdater";
import OrderTimeline from "@/components/ui/OrderTimeline";
import { getAdminOrder } from "@/lib/admin-orders";
import { formatDateTime, formatPrice } from "@/lib/format";
import { PAYMENT_LABELS } from "@/lib/order-status";
import { requireAdmin } from "@/lib/session";

// /admin/orders/[orderId]: everything about one order, the next allowed
// status buttons and the activity log of who changed what.

export const metadata = { title: "Order" };

const card = "border border-line bg-white p-5 sm:p-6";
const docLink =
  "inline-flex h-11 items-center gap-2 border border-line bg-white px-5 text-[11px] uppercase tracking-[0.2em] text-ink transition-colors hover:border-ink";
const label = "mb-4 text-[10px] uppercase tracking-[0.2em] text-neutral-500";

export default async function AdminOrderPage({ params }) {
  const { orderId } = await params;
  await requireAdmin(`/admin/orders/${orderId}`);
  const order = await getAdminOrder(orderId);
  if (!order) notFound();

  const address = order.shippingAddress;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);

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
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">
          Placed {formatDateTime(order.createdAt)}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-serif text-3xl font-medium text-ink md:text-4xl">{order.orderNumber}</h1>
          <StatusBadge status={order.status} />
          <StatusBadge kind="payment" status={order.paymentStatus} />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/admin/orders/${order.id}/invoice`} className={docLink}>
            <FileText className="h-4 w-4" strokeWidth={1.5} />
            Invoice
          </Link>
          <Link href={`/admin/orders/${order.id}/invoice?type=packing`} className={docLink}>
            <Package className="h-4 w-4" strokeWidth={1.5} />
            Packing slip
          </Link>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-6">
          <section className={card}>
            <h2 className={label}>Update status</h2>
            <StatusUpdater orderId={order.id} status={order.status} paymentMethod={order.paymentMethod} />
          </section>

          <section className={card}>
            <h2 className={label}>
              Items ({itemCount})
            </h2>
            <ul className="border-t border-line">
              {order.items.map((item) => (
                <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 border-b border-line py-4">
                  <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-neutral-100">
                    {item.image && <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <Link href={`/products/${item.slug}`} className="font-medium text-ink hover:opacity-60">
                      {item.name}
                    </Link>
                    <p className="text-xs text-neutral-500">
                      {item.color} / {item.size}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {formatPrice(item.price)} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm text-ink">{formatPrice(item.price * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <dl className="ml-auto mt-4 max-w-xs space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-neutral-500">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-neutral-500">Delivery</dt>
                <dd>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-2 font-medium">
                <dt>Total</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
            </dl>
          </section>

          <section className={card}>
            <h2 className={label}>Activity log</h2>
            <OrderTimeline history={order.statusHistory} forAdmin />
          </section>
        </div>

        <aside className="space-y-6">
          <section className={`${card} text-sm`}>
            <h2 className={label}>Customer</h2>
            <p className="text-ink">{order.customer.name}</p>
            <p className="break-all text-neutral-500">{order.customer.email}</p>
          </section>

          <section className={`${card} text-sm`}>
            <h2 className={label}>Delivery address</h2>
            <p className="text-ink">{address.fullName}</p>
            <p className="text-neutral-500">{address.address}</p>
            <p className="text-neutral-500">
              {address.area}, {address.district}
            </p>
            <a href={`tel:${address.phone}`} className="mt-2 inline-block text-ink underline underline-offset-4">
              {address.phone}
            </a>
            <Link
              href={`/admin/orders?q=${address.phone}`}
              className="mt-3 block text-xs text-neutral-500 underline-offset-4 hover:text-ink hover:underline"
            >
              Other orders to this phone
            </Link>
            {order.note && <p className="mt-4 border-t border-line pt-4 text-neutral-600">Note: {order.note}</p>}
          </section>

          <section className={`${card} text-sm`}>
            <h2 className={label}>Payment</h2>
            <p className="text-ink">{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
            <p className="text-neutral-500">
              {order.paymentStatus === "paid"
                ? `Paid ${formatPrice(order.total)}`
                : order.status === "cancelled"
                  ? "Not collected (cancelled)"
                  : `Collect ${formatPrice(order.total)} on delivery`}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
