import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, FileText } from "lucide-react";
import CancelOrderButton from "@/components/account/CancelOrderButton";
import OrderStatusBadge from "@/components/account/OrderStatusBadge";
import OrderTimeline from "@/components/ui/OrderTimeline";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { formatDate, formatPrice } from "@/lib/format";
import { getUserOrder } from "@/lib/orders";
import { PAYMENT_LABELS, STATUS_LABELS, STATUS_STEPS, canCustomerCancel } from "@/lib/order-status";
import { requireUser } from "@/lib/session";
import { buildWhatsAppLink, orderConfirmMessage } from "@/lib/whatsapp";

// /account/orders/[orderId]: one order with progress, items, address and totals.
// The query matches the order id AND the signed-in user's id, so someone
// else's order (or a made-up id) gives the 404 page.
// Pending orders get "Confirm on WhatsApp" (when a shop number is set).

export const metadata = { title: "Order" };

const label = "mb-3 text-[11px] uppercase tracking-[0.2em] text-neutral-500";

function OrderProgress({ order }) {
  if (order.status === "cancelled") {
    return (
      <p className="flex items-center gap-3 text-sm text-red-700">
        <span className="h-2.5 w-2.5 rounded-full bg-red-600" />
        Cancelled{order.cancelledAt ? ` on ${formatDate(order.cancelledAt)}` : ""}
      </p>
    );
  }

  const current = STATUS_STEPS.indexOf(order.status);
  return (
    <ol className="grid grid-cols-4 gap-2">
      {STATUS_STEPS.map((step, i) => (
        <li key={step}>
          <div className={`mb-2 h-1 ${i <= current ? "bg-ink" : "bg-line"}`} />
          <p
            className={`text-[10px] uppercase tracking-[0.15em] ${
              i <= current ? "text-ink" : "text-neutral-400"
            }`}
            aria-current={i === current ? "step" : undefined}
          >
            {step === "pending" ? "Placed" : STATUS_LABELS[step]}
          </p>
        </li>
      ))}
    </ol>
  );
}

export default async function AccountOrderPage({ params }) {
  const { orderId } = await params;
  const user = await requireUser(`/account/orders/${orderId}`);
  const order = await getUserOrder(user.id, orderId);
  if (!order) notFound();

  const address = order.shippingAddress;
  const whatsAppHref = order.status === "pending" ? buildWhatsAppLink(orderConfirmMessage(order)) : null;

  return (
    <div>
      <Link
        href="/account/orders"
        className="mb-8 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-colors hover:text-ink"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
        All orders
      </Link>

      <header className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">
            Placed {formatDate(order.createdAt)}
          </p>
          <h1 className="flex flex-wrap items-center gap-4 font-serif text-3xl font-medium text-ink md:text-4xl">
            {order.orderNumber}
            <OrderStatusBadge status={order.status} />
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={`/account/orders/${order.id}/invoice`}
            className="inline-flex h-11 items-center gap-2 border border-ink px-5 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-bone"
          >
            <FileText className="h-4 w-4" strokeWidth={1.5} />
            View invoice
          </Link>
          {canCustomerCancel(order) && <CancelOrderButton orderId={order.id} />}
        </div>
      </header>

      <section className="mb-10 border border-line bg-white p-6">
        <h2 className={label}>Progress</h2>
        <OrderProgress order={order} />
        {canCustomerCancel(order) && (
          <p className="mt-4 text-xs text-neutral-500">
            You can cancel until we confirm the order.
          </p>
        )}
        {whatsAppHref && (
          <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-neutral-500">Waiting for our call? Confirm it on WhatsApp instead.</p>
            <WhatsAppButton href={whatsAppHref} className="shrink-0 sm:w-auto">
              Confirm on WhatsApp
            </WhatsAppButton>
          </div>
        )}
        {order.statusHistory.length > 0 && (
          <div className="mt-6 border-t border-line pt-6">
            <h3 className={label}>History</h3>
            <OrderTimeline history={order.statusHistory} />
          </div>
        )}
      </section>

      <section className="mb-10">
        <h2 className={label}>Items</h2>
        <ul className="border-t border-line">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4 border-b border-line py-5">
              <Link
                href={`/products/${item.slug}`}
                className="relative h-24 w-20 shrink-0 overflow-hidden bg-neutral-100"
              >
                {item.image && <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />}
              </Link>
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
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="border border-line bg-white p-6 text-sm">
          <h2 className={label}>Delivery address</h2>
          <p className="text-ink">{address.fullName}</p>
          <p className="text-neutral-500">
            {address.address}, {address.area}, {address.district}
          </p>
          <p className="text-neutral-500">{address.phone}</p>
          {order.note && (
            <p className="mt-4 border-t border-line pt-4 text-neutral-500">Note: {order.note}</p>
          )}
        </section>

        <section className="border border-line bg-white p-6 text-sm">
          <h2 className={label}>Payment</h2>
          <dl className="space-y-2">
            <div className="flex justify-between">
              <dt className="text-neutral-500">Subtotal</dt>
              <dd>{formatPrice(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-neutral-500">Delivery</dt>
              <dd>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 font-medium">
              <dt>Total</dt>
              <dd>{formatPrice(order.total)}</dd>
            </div>
          </dl>
          <p className="mt-4 text-neutral-500">
            {PAYMENT_LABELS[order.paymentMethod]} ·{" "}
            {order.paymentStatus === "paid" ? "Paid" : order.status === "cancelled" ? "Not charged" : "Unpaid"}
          </p>
        </section>
      </div>
    </div>
  );
}
