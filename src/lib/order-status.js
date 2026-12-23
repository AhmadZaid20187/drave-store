// Order status rules, labels and badge colors. Shared by the account pages,
// the admin dashboard and the server code that changes statuses.

export const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

// How each statusHistory entry reads in the admin activity log:
// "<who> confirmed DRV-..."
export const HISTORY_VERBS = {
  pending: "placed",
  confirmed: "confirmed",
  shipped: "marked as shipped",
  delivered: "marked as delivered",
  cancelled: "cancelled",
};

export const STATUS_BADGE_CLASSES = {
  pending: "bg-amber-50 text-amber-800",
  confirmed: "bg-bone text-ink",
  shipped: "bg-ink text-white",
  delivered: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-red-50 text-red-700",
};

export const PAYMENT_STATUS_LABELS = {
  unpaid: "Unpaid",
  paid: "Paid",
  refunded: "Refunded",
};

export const PAYMENT_BADGE_CLASSES = {
  unpaid: "bg-neutral-100 text-neutral-600",
  paid: "bg-emerald-50 text-emerald-800",
  refunded: "bg-sky-50 text-sky-800",
};

// The normal path of an order, for the progress steps on the detail page
export const STATUS_STEPS = ["pending", "confirmed", "shipped", "delivered"];

export const PAYMENT_LABELS = {
  cod: "Cash on delivery",
};

// The only status changes an admin may make. Anything else is refused on
// the server. Cancelling is allowed until the order has been shipped.
export const ADMIN_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

export function nextStatuses(status) {
  return ADMIN_TRANSITIONS[status] ?? [];
}

export function canMoveTo(from, to) {
  return nextStatuses(from).includes(to);
}

// Customers may only cancel while the order hasn't been confirmed yet
export function canCustomerCancel(order) {
  return order.status === "pending";
}
