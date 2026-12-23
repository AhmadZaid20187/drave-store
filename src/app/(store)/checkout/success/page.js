import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CircleCheck } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { getUserOrderByNumber } from "@/lib/orders";
import { PAYMENT_LABELS } from "@/lib/order-status";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { requireUser } from "@/lib/session";
import { buildWhatsAppLink, orderConfirmMessage } from "@/lib/whatsapp";

// /checkout/success?order=DRV-...: thank-you page after placing an order.
// Only the order's owner can see it; anything else shows the 404 page.
// "Confirm on WhatsApp" (when a shop number is set) sends the order details
// in a chat, so the customer can confirm without waiting for the call.

export const instant = false;

export const metadata = {
  title: "Order placed",
  robots: { index: false },
};

export default function CheckoutSuccessPage({ searchParams }) {
  return (
    <div className="container-drave pb-24">
      <Suspense fallback={<div className="min-h-[60vh] animate-pulse" aria-busy="true" />}>
        <SuccessContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function SuccessContent({ searchParams }) {
  const { order: orderNumber } = await searchParams;
  const user = await requireUser("/account/orders");
  const order = await getUserOrderByNumber(user.id, orderNumber);
  if (!order) notFound();

  const { shippingAddress: address } = order;
  const whatsAppHref = buildWhatsAppLink(orderConfirmMessage(order));

  return (
    <div className="mx-auto max-w-2xl py-12 md:py-16">
      <div className="mb-10 text-center">
        <CircleCheck className="mx-auto mb-5 h-12 w-12 text-ink" strokeWidth={1} />
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Thank you</p>
        <h1 className="mb-3 font-serif text-4xl font-medium text-ink md:text-5xl">Order placed</h1>
        <p className="text-sm text-neutral-500">
          Order <span className="font-medium text-ink">{order.orderNumber}</span>. We&apos;ll call{" "}
          {address.phone} to confirm it.
        </p>
      </div>

      <div className="bg-paper p-6 md:p-8">
        <ul className="mb-6 space-y-4 border-b border-line pb-6">
          {order.items.map((item) => (
            <li key={`${item.productId}-${item.size}-${item.color}`} className="flex gap-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-neutral-100">
                {item.image && (
                  <Image src={item.image} alt="" fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium text-ink">{item.name}</p>
                <p className="text-xs text-neutral-500">
                  {item.color} / {item.size} · Qty {item.quantity}
                </p>
              </div>
              <p className="text-sm text-ink">{formatPrice(item.price * item.quantity)}</p>
            </li>
          ))}
        </ul>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-neutral-500">Subtotal</dt>
            <dd>{formatPrice(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Delivery</dt>
            <dd>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-line pt-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.2em]">Total to pay</dt>
            <dd className="text-xl font-medium">{formatPrice(order.total)}</dd>
          </div>
        </dl>

        <div className="mt-8 grid gap-6 border-t border-line pt-6 text-sm sm:grid-cols-2">
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500">Deliver to</p>
            <p className="text-ink">{address.fullName}</p>
            <p className="text-neutral-500">
              {address.address}, {address.area}, {address.district}
            </p>
            <p className="text-neutral-500">{address.phone}</p>
          </div>
          <div>
            <p className="mb-2 text-[11px] uppercase tracking-[0.2em] text-neutral-500">Payment</p>
            <p className="text-ink">{PAYMENT_LABELS[order.paymentMethod]}</p>
            <p className="text-neutral-500">Pay {formatPrice(order.total)} when it arrives.</p>
          </div>
        </div>
      </div>

      {whatsAppHref && (
        <div className="mt-8 border border-line bg-white p-6 text-center">
          <p className="mb-4 text-sm text-neutral-500">
            Want it confirmed faster? Send us the order on WhatsApp.
          </p>
          <WhatsAppButton href={whatsAppHref} className="mx-auto sm:max-w-sm">
            Confirm on WhatsApp
          </WhatsAppButton>
        </div>
      )}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <Link
          href={`/account/orders/${order.id}`}
          className="flex h-12 items-center justify-center gap-3 bg-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
        >
          View order
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
        <Link
          href={`/account/orders/${order.id}/invoice`}
          className="flex h-12 items-center justify-center border border-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-bone"
        >
          View invoice
        </Link>
        <Link
          href="/shop"
          className="flex h-12 items-center justify-center border border-ink px-8 text-[11px] font-medium uppercase tracking-[0.2em] text-ink transition-colors hover:bg-bone"
        >
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
