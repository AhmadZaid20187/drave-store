// Shared lists used by the models, the seed script and (later) the UI.

export const CATEGORIES = [
  "t-shirts",
  "hoodies",
  "jackets",
  "joggers",
  "accessories",
];

export const SIZES = ["S", "M", "L", "XL", "XXL", "One Size"];

// Who can change an order, saved as statusHistory.by.role
export const ORDER_ACTORS = ["customer", "admin"];

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

// Cash on delivery only for now (orders can also be confirmed on WhatsApp).
// Online payment (SSLCommerz or bKash) is "Later"; paymentMethod and
// paymentStatus stay on orders for it.
export const PAYMENT_METHODS = ["cod"];

export const PAYMENT_STATUSES = ["unpaid", "paid", "refunded"];

// Stored on the Better Auth user as "role" (default "customer").
// superadmin: everything an admin can do, plus /admin/users (make or remove
// admins, block accounts). Only scripts/make-superadmin.js can create one.
export const ROLES = ["customer", "admin", "superadmin"];

// Roles that can open /admin
export const ADMIN_ROLES = ["admin", "superadmin"];

// The only roles the website can give (super admins are made by the script)
export const ASSIGNABLE_ROLES = ["customer", "admin"];

export function isAdminRole(role) {
  return ADMIN_ROLES.includes(role);
}

// Collections: limits shared by the model (server) and the admin form (browser)
export const MAX_COLLECTION_PRODUCTS = 48;
export const COLLECTION_LIMITS = { name: 60, description: 600 };

// Most images one product can have (admin form and server check)
export const MAX_PRODUCT_IMAGES = 8;
