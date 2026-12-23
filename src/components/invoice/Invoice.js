import Image from "next/image";
import { Noto_Sans_Bengali } from "next/font/google";
import { formatDate, formatPrice } from "@/lib/format";
import { amountToCollect, invoiceNumber } from "@/lib/invoice";
import { PAYMENT_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/order-status";
import { SITE } from "@/lib/site";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";

// Invoice: one order on an A4 sheet, black and white. Used by the customer's
// invoice page, the admin's, and the admin's "print together" page.
//
// type "invoice": prices, totals and, for unpaid cash on delivery, "Amount to
//                 collect"
// type "packing": packing slip for inside the parcel. No prices anywhere.
//
// Print rules (A4, one order per page) are under PRINT in globals.css.

// Inter has no ৳ sign and no Bangla letters. This font has both; the browser
// uses it only for those characters. Loaded only on pages with an invoice.
const bengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bengali",
  display: "swap",
});

const label = "mb-1.5 text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-600";
const th = "border-b border-ink py-2 pr-3 text-[10px] font-medium uppercase tracking-[0.15em] last:pr-0";
const td = "border-b border-neutral-300 py-2 pr-3 align-top last:pr-0";
// Size and color get their own columns on paper and wide screens. On phones
// they sit under the product name instead.
const wide = "hidden sm:table-cell print:table-cell";

function Shop() {
  const lines = [
    SITE.address,
    SITE.phone && `Phone: ${SITE.phone}`,
    WHATSAPP_NUMBER && `WhatsApp: +${WHATSAPP_NUMBER}`,
    SITE.email,
  ].filter(Boolean);
  return (
    <div>
      <Image src="/assets/logo.png" alt={SITE.name} width={759} height={371} sizes="120px" loading="eager" className="h-10 w-auto" />
      <div className="mt-3 max-w-60 text-xs leading-relaxed text-neutral-700">
        {lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
      </div>
    </div>
  );
}

function Detail({ name, children }) {
  return (
    <div className="flex justify-between gap-6 sm:justify-end print:justify-end">
      <dt className="text-neutral-600">{name}</dt>
      <dd className="min-w-32 text-right font-medium">{children}</dd>
    </div>
  );
}

export default function Invoice({ order, type = "invoice" }) {
  const isPacking = type === "packing";
  const address = order.shippingAddress;
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const toCollect = amountToCollect(order);
  const cancelled = order.status === "cancelled";

  return (
    <article className={`invoice-sheet ${bengali.variable} border border-line bg-white p-5 text-[13px] leading-normal text-ink sm:p-10`}>
      {/* Shop and document details */}
      <header className="flex flex-col gap-6 border-b border-ink pb-6 sm:flex-row sm:justify-between print:flex-row print:justify-between">
        <Shop />
        <div className="sm:text-right print:text-right">
          <h2 className="mb-3 font-serif text-3xl font-medium leading-none">{isPacking ? "Packing slip" : "Invoice"}</h2>
          <dl className="space-y-1 text-xs">
            {!isPacking && <Detail name="Invoice no.">{invoiceNumber(order.orderNumber)}</Detail>}
            <Detail name="Order no.">{order.orderNumber}</Detail>
            <Detail name="Order date">{formatDate(order.createdAt)}</Detail>
            {!isPacking && (
              <>
                <Detail name="Payment">{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</Detail>
                <Detail name="Payment status">
                  {cancelled && order.paymentStatus === "unpaid"
                    ? "Not charged"
                    : (PAYMENT_STATUS_LABELS[order.paymentStatus] ?? order.paymentStatus)}
                </Detail>
              </>
            )}
          </dl>
        </div>
      </header>

      {cancelled && (
        <p className="mt-5 border-2 border-ink px-4 py-2 text-center text-xs font-medium uppercase tracking-[0.2em]">
          Order cancelled
        </p>
      )}

      {/* Customer */}
      <section className="py-6">
        <h3 className={label}>{isPacking ? "Deliver to" : "Bill and deliver to"}</h3>
        <p className="text-sm font-medium">{address.fullName}</p>
        <p>{address.phone}</p>
        <p className="max-w-md break-words">
          {address.address}, {address.area}, {address.district}
        </p>
        {isPacking && order.note && <p className="mt-2 max-w-md break-words">Note: {order.note}</p>}
      </section>

      {/* Items */}
      <table className="w-full border-t border-ink text-left">
        <thead>
          <tr>
            <th scope="col" className={th}>Product</th>
            <th scope="col" className={`${th} ${wide}`}>Size</th>
            <th scope="col" className={`${th} ${wide}`}>Color</th>
            <th scope="col" className={`${th} text-right`}>Qty</th>
            {!isPacking && (
              <>
                <th scope="col" className={`${th} text-right`}>Price</th>
                <th scope="col" className={`${th} text-right`}>Total</th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {order.items.map((item) => (
            <tr key={`${item.productId}-${item.size}-${item.color}`} className="break-inside-avoid">
              <td className={`${td} font-medium`}>
                {item.name}
                <span className="block text-xs font-normal text-neutral-600 sm:hidden print:hidden">
                  {item.size} / {item.color}
                </span>
              </td>
              <td className={`${td} ${wide}`}>{item.size}</td>
              <td className={`${td} ${wide}`}>{item.color}</td>
              <td className={`${td} text-right`}>{item.quantity}</td>
              {!isPacking && (
                <>
                  <td className={`${td} whitespace-nowrap text-right`}>{formatPrice(item.price)}</td>
                  <td className={`${td} whitespace-nowrap text-right`}>{formatPrice(item.price * item.quantity)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals, or the number of pieces on a packing slip */}
      <div className="break-inside-avoid pt-4">
        {isPacking ? (
          <p className="text-right font-medium">
            {itemCount} {itemCount === 1 ? "piece" : "pieces"} in this parcel
          </p>
        ) : (
          <>
            <dl className="ml-auto max-w-72 space-y-1.5">
              <div className="flex justify-between gap-6">
                <dt className="text-neutral-600">Subtotal</dt>
                <dd>{formatPrice(order.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-6">
                <dt className="text-neutral-600">Shipping fee</dt>
                <dd>{order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}</dd>
              </div>
              <div className="flex justify-between gap-6 border-t border-ink pt-2 text-base font-medium">
                <dt>Total (BDT)</dt>
                <dd>{formatPrice(order.total)}</dd>
              </div>
              {toCollect > 0 && (
                <div className="mt-3 flex items-center justify-between gap-6 border-2 border-ink px-3 py-2 text-base font-semibold">
                  <dt>Amount to collect</dt>
                  <dd>{formatPrice(toCollect)}</dd>
                </div>
              )}
            </dl>
          </>
        )}
      </div>

      {/* Thank you and returns */}
      <footer className="mt-8 break-inside-avoid border-t border-ink pt-5 text-xs leading-relaxed text-neutral-700">
        <p className="mb-1 font-serif text-lg text-ink">Thank you for choosing {SITE.name}.</p>
        <p>
          Returns and exchanges: within {SITE.returnDays} days of delivery, unworn and with tags on. Message us with your
          order number.
        </p>
      </footer>
    </article>
  );
}
