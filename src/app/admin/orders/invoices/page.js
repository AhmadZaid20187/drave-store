import { notFound } from "next/navigation";
import InvoiceView from "@/components/invoice/InvoiceView";
import { getAdminOrdersByIds } from "@/lib/admin-orders";
import { INVOICE_TYPES, parseInvoiceType } from "@/lib/invoice";
import { requireAdmin } from "@/lib/session";

// /admin/orders/invoices?ids=a,b,c: the orders ticked in the order list, to
// print together, one per page. ?type=packing prints their packing slips.

export const metadata = {
  title: "Print orders",
  robots: { index: false, follow: false },
};

export default async function AdminInvoicesPage({ searchParams }) {
  await requireAdmin("/admin/orders");
  const { ids, type: rawType } = await searchParams;
  const type = parseInvoiceType(rawType);
  const orders = await getAdminOrdersByIds([ids].flat().join(",").split(","));
  if (orders.length === 0) notFound();

  const base = `/admin/orders/invoices?ids=${orders.map((order) => order.id).join(",")}`;
  const name = INVOICE_TYPES[type];

  return (
    <InvoiceView
      orders={orders}
      type={type}
      title={`${orders.length} ${name.toLowerCase()}${orders.length === 1 ? "" : "s"}`}
      fileName={`DRAVE-${type === "packing" ? "packing-slips" : "invoices"}-${orders.length}`}
      backHref="/admin/orders"
      backLabel="All orders"
      typeHrefs={{ invoice: base, packing: `${base}&type=packing` }}
    />
  );
}
