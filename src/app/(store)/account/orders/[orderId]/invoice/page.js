import { notFound } from "next/navigation";
import InvoiceView from "@/components/invoice/InvoiceView";
import { invoiceNumber } from "@/lib/invoice";
import { getUserOrder } from "@/lib/orders";
import { requireUser } from "@/lib/session";

// /account/orders/[orderId]/invoice: the customer's own invoice, to print or
// save as PDF. The query matches the order id AND the signed-in user's id, so
// anyone else's order (or a made-up id) gives the 404 page.

export const metadata = {
  title: "Invoice",
  robots: { index: false, follow: false },
};

export default async function AccountInvoicePage({ params }) {
  const { orderId } = await params;
  const user = await requireUser(`/account/orders/${orderId}/invoice`);
  const order = await getUserOrder(user.id, orderId);
  if (!order) notFound();

  return (
    <InvoiceView
      orders={[order]}
      title="Invoice"
      fileName={`DRAVE-${invoiceNumber(order.orderNumber)}`}
      backHref={`/account/orders/${order.id}`}
      backLabel="Back to order"
    />
  );
}
