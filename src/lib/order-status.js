// Labels and badge colors for order statuses, shared by the account pages
// (and later the admin dashboard).

export const STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_BADGE_CLASSES = {
  pending: "bg-amber-50 text-amber-800",
  confirmed: "bg-bone text-ink",
  shipped: "bg-ink text-white",
  delivered: "bg-emerald-50 text-emerald-800",
  cancelled: "bg-red-50 text-red-700",
};

// The normal path of an order, for the progress steps on the detail page
export const STATUS_STEPS = ["pending", "confirmed", "shipped", "delivered"];

export const PAYMENT_LABELS = {
  cod: "Cash on delivery",
};

// Customers may only cancel while the order hasn't been confirmed yet
export function canCustomerCancel(order) {
  return order.status === "pending";
}
