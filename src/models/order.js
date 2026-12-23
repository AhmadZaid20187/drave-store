import { ObjectId } from "mongodb";
import {
  ORDER_ACTORS,
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  SIZES,
} from "../lib/constants.js";
import {
  checkAddress,
  checkTimestamps,
  isDate,
  isNonEmptyString,
  isNonNegativeInt,
  isPositiveInt,
} from "./shared.js";

// orders collection
//
// {
//   orderNumber: "DRV-20261211-0042", readable, unique (date in Dhaka time + daily count)
//   userId: "better-auth-user-id",
//   customer: { name, email },       copied at checkout
//   items: [{ productId: ObjectId, slug, name, image, price, size, color, quantity }],
//                                   name, image and price are copied from the product
//                                   on the server at checkout, never from the browser
//   shippingAddress: { fullName, phone, district, area, address },
//   note: "Call before coming",     optional
//   subtotal: 4580,                 BDT, sum of price * quantity
//   shippingFee: 120,               from src/lib/shipping.js
//   total: 4700,                    subtotal + shippingFee
//   paymentMethod: "cod",
//   paymentStatus: "unpaid",        unpaid | paid | refunded
//   status: "pending",              pending | confirmed | shipped | delivered | cancelled
//   statusHistory: [{ status, at: Date, by: { id, name, role } }],
//                                   by = who changed it (the customer or an admin)
//   requestId: "uuid",              one per checkout attempt, stops double orders
//   cancelledAt: Date,              only when cancelled
//   paidAt: Date,                   when the money came in (COD: marked delivered)
//   createdAt: Date,
//   updatedAt: Date,
// }

export const ORDERS = "orders";
export const COUNTERS = "counters"; // { _id: "order-20261211", seq: 42 }

const ORDER_NUMBER = /^DRV-\d{8}-\d{4,}$/;

// Returns a list of error messages. An empty list means the order is valid.
export function validateOrder(order) {
  const errors = [];

  if (!order || typeof order !== "object") {
    return ["Order must be an object"];
  }

  if (!ORDER_NUMBER.test(order.orderNumber ?? "")) {
    errors.push("orderNumber must look like DRV-20261211-0042");
  }
  if (!isNonEmptyString(order.userId)) errors.push("userId is required");
  if (!isNonEmptyString(order.customer?.email)) errors.push("customer.email is required");

  let itemsTotal = 0;
  if (!Array.isArray(order.items) || order.items.length === 0) {
    errors.push("order has no items");
  } else {
    order.items.forEach((item, i) => {
      if (!(item?.productId instanceof ObjectId)) {
        errors.push(`items[${i}].productId must be an ObjectId`);
      }
      if (!isNonEmptyString(item?.name)) errors.push(`items[${i}].name is required`);
      if (!isNonEmptyString(item?.slug)) errors.push(`items[${i}].slug is required`);
      if (!isPositiveInt(item?.price)) {
        errors.push(`items[${i}].price must be a whole number of taka above 0`);
      }
      if (!SIZES.includes(item?.size)) errors.push(`items[${i}].size is not valid`);
      if (!isNonEmptyString(item?.color)) errors.push(`items[${i}].color is required`);
      if (!isPositiveInt(item?.quantity)) {
        errors.push(`items[${i}].quantity must be 1 or more`);
      }

      if (isPositiveInt(item?.price) && isPositiveInt(item?.quantity)) {
        itemsTotal += item.price * item.quantity;
      }
    });
  }

  checkAddress(order.shippingAddress, "shippingAddress", errors);

  if (!isNonNegativeInt(order.subtotal)) {
    errors.push("subtotal must be a whole number, 0 or more");
  } else if (order.subtotal !== itemsTotal) {
    errors.push("subtotal does not match the items");
  }

  if (!isNonNegativeInt(order.shippingFee)) {
    errors.push("shippingFee must be a whole number, 0 or more");
  }

  if (!isNonNegativeInt(order.total)) {
    errors.push("total must be a whole number, 0 or more");
  } else if (order.total !== order.subtotal + order.shippingFee) {
    errors.push("total must equal subtotal + shippingFee");
  }

  if (!PAYMENT_METHODS.includes(order.paymentMethod)) {
    errors.push(`paymentMethod must be one of: ${PAYMENT_METHODS.join(", ")}`);
  }
  if (!PAYMENT_STATUSES.includes(order.paymentStatus)) {
    errors.push(`paymentStatus must be one of: ${PAYMENT_STATUSES.join(", ")}`);
  }
  if (!ORDER_STATUSES.includes(order.status)) {
    errors.push(`status must be one of: ${ORDER_STATUSES.join(", ")}`);
  }

  if (
    !Array.isArray(order.statusHistory) ||
    order.statusHistory.some(
      (h) =>
        !ORDER_STATUSES.includes(h?.status) ||
        !isDate(h?.at) ||
        (h.by != null && (!isNonEmptyString(h.by.id) || !ORDER_ACTORS.includes(h.by.role)))
    )
  ) {
    errors.push("statusHistory must be a list of { status, at, by }");
  }

  checkTimestamps(order, errors);

  return errors;
}

export async function createOrderIndexes(db) {
  await db.collection(ORDERS).createIndexes([
    // "My orders" page: a user's orders, newest first
    { key: { userId: 1, createdAt: -1 }, name: "user_orders" },
    // Admin: filter orders by status, newest first
    { key: { status: 1, createdAt: -1 }, name: "status_orders" },
    // Look up by order number (success page, admin search)
    { key: { orderNumber: 1 }, name: "orderNumber_unique", unique: true },
    // The same checkout attempt can only create one order
    {
      key: { userId: 1, requestId: 1 },
      name: "user_request_unique",
      unique: true,
      partialFilterExpression: { requestId: { $type: "string" } },
    },
  ]);
}
