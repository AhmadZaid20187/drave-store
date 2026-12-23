import { notFound } from "next/navigation";
import InvoiceView from "@/components/invoice/InvoiceView";
import { getAdminOrder } from "@/lib/admin-orders";
import { INVOICE_TYPES, invoiceNumber, parseInvoiceType } from "@/lib/invoice";
import { requireAdmin } from "@/lib/session";

// /admin/orders/[orderId]/invoice: any order's invoice, or its packing slip
// without prices (?type=packing).

export const metadata = {
  title: "Invoice",
  robots: { index: false, follow: false },
};

export default async function AdminInvoicePage({ params, searchParams }) {
  const { orderId } = await params;
  await requireAdmin(`/admin/orders/${orderId}/invoice`);
  const order = await getAdminOrder(orderId);
  if (!order) notFound();

  const type = parseInvoiceType((await searchParams).type);
  const base = `/admin/orders/${order.id}`;

  return (
    <InvoiceView
      orders={[order]}
      type={type}
      title={INVOICE_TYPES[type]}
      fileName={type === "packing" ? `DRAVE-packing-${order.orderNumber}` : `DRAVE-${invoiceNumber(order.orderNumber)}`}
      backHref={base}
      backLabel="Back to order"
      typeHrefs={{ invoice: `${base}/invoice`, packing: `${base}/invoice?type=packing` }}
    />
  );
}
