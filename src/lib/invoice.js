// Invoice rules shared by the invoice pages, buttons and the printed sheet.
// Safe to use in server and client components.

export const MAX_PRINT_ORDERS = 50; // orders in one "print together" page

// "invoice" has prices; "packing" is the packing slip for inside the parcel
export const INVOICE_TYPES = { invoice: "Invoice", packing: "Packing slip" };

export function parseInvoiceType(value) {
  return value === "packing" ? "packing" : "invoice";
}

// "DRV-20261211-0042" -> "INV-20261211-0042": one order, one invoice number
export function invoiceNumber(orderNumber) {
  return orderNumber.replace(/^DRV-/, "INV-");
}

// What the courier still has to collect: unpaid cash on delivery orders only
export function amountToCollect(order) {
  const due = order.paymentMethod === "cod" && order.paymentStatus === "unpaid" && order.status !== "cancelled";
  return due ? order.total : 0;
}
