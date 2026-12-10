// Shared lists used by the models, the seed script and (later) the UI.

export const CATEGORIES = [
  "t-shirts",
  "hoodies",
  "jackets",
  "joggers",
  "accessories",
];

export const SIZES = ["S", "M", "L", "XL", "XXL", "One Size"];

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

// Cash on delivery only for now. SSLCommerz or bKash are added in the payment step.
export const PAYMENT_METHODS = ["cod"];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"];

// Stored on the Better Auth user as "role" (default "customer")
export const ROLES = ["customer", "admin"];
