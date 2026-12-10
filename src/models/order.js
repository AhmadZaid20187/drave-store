import { ObjectId } from "mongodb";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  SIZES,
} from "../lib/constants.js";
import {
  checkAddress,
  checkTimestamps,
  isNonEmptyString,
  isNonNegativeInt,
  isPositiveInt,
} from "./shared.js";

// orders collection
//
// {
//   userId: "better-auth-user-id",
//   items: [{ productId: ObjectId, name, price, size, color, quantity }],
//                                   name and price are copied from the product
//                                   on the server at checkout, never from the browser
//   shippingAddress: { fullName, phone, address, city },
//   subtotal: 4580,                 BDT, sum of price * quantity
//   shippingFee: 120,
//   total: 4700,                    subtotal + shippingFee
//   paymentMethod: "cod",
//   paymentStatus: "unpaid",        unpaid | paid | refunded
//   status: "pending",              pending | confirmed | shipped | delivered | cancelled
//   createdAt: Date,
//   updatedAt: Date,
// }

export const ORDERS = "orders";

// Returns a list of error messages. An empty list means the order is valid.
export function validateOrder(order) {
  const errors = [];

  if (!order || typeof order !== "object") {
    return ["Order must be an object"];
  }

  if (!isNonEmptyString(order.userId)) errors.push("userId is required");

  let itemsTotal = 0;
  if (!Array.isArray(order.items) || order.items.length === 0) {
    errors.push("order has no items");
  } else {
    order.items.forEach((item, i) => {
      if (!(item?.productId instanceof ObjectId)) {
        errors.push(`items[${i}].productId must be an ObjectId`);
      }
      if (!isNonEmptyString(item?.name)) errors.push(`items[${i}].name is required`);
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

  checkTimestamps(order, errors);

  return errors;
}

export async function createOrderIndexes(db) {
  await db.collection(ORDERS).createIndexes([
    // "My orders" page: a user's orders, newest first
    { key: { userId: 1, createdAt: -1 }, name: "user_orders" },
    // Admin: filter orders by status, newest first
    { key: { status: 1, createdAt: -1 }, name: "status_orders" },
  ]);
}
