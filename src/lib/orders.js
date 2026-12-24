import "server-only";
import { ObjectId } from "mongodb";
import { getClient, getDb, DB_NAME } from "@/lib/db";
import { cleanCartItems } from "@/lib/cart";
import { shippingFeeFor } from "@/lib/shipping";
import { addAddress } from "@/lib/profile";
import { COUNTERS, ORDERS, validateOrder } from "@/models/order";
import { PRODUCTS } from "@/models/product";
import { imageUrl } from "@/lib/images";
import { isObjectIdString } from "@/lib/validate";

// Orders: placing, reading and cancelling. Server only.
//
// Money and stock rules:
// - The browser only sends productId, size, color, quantity and the address.
//   Names, images and prices come from MongoDB here.
// - Stock is lowered inside a transaction with an update that only matches
//   while stock >= quantity. If any line fails, nothing is saved.

export class OrderError extends Error {
  constructor(message, { status = 400, code = "ORDER_ERROR", item = null } = {}) {
    super(message);
    this.status = status;
    this.code = code;
    this.item = item;
  }
}

// "20261211" in Dhaka time
function dhakaDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" })
    .format(date)
    .replaceAll("-", "");
}

export function toPlainOrder(order) {
  return {
    id: order._id.toString(),
    orderNumber: order.orderNumber,
    customer: order.customer,
    items: order.items.map((item) => ({ ...item, productId: item.productId.toString() })),
    shippingAddress: order.shippingAddress,
    note: order.note ?? "",
    subtotal: order.subtotal,
    shippingFee: order.shippingFee,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentStatus: order.paymentStatus,
    status: order.status,
    statusHistory: (order.statusHistory ?? []).map((entry) => ({
      status: entry.status,
      at: entry.at,
      by: entry.by ?? null,
    })),
    createdAt: order.createdAt,
    cancelledAt: order.cancelledAt ?? null,
  };
}

// Who made a status change, saved in statusHistory: { id, name, role }
export function actorOf(user, role) {
  return { id: user.id, name: user.name, role };
}

// Puts the items of a cancelled order back in stock (inside a transaction)
export async function restockItems(db, items, { session, now = new Date() }) {
  for (const item of items) {
    await db.collection(PRODUCTS).updateOne(
      { _id: item.productId, "variants.size": item.size, "variants.color": item.color },
      { $inc: { "variants.$[v].stock": item.quantity }, $set: { updatedAt: now } },
      { arrayFilters: [{ "v.size": item.size, "v.color": item.color }], session }
    );
  }
}

// Places a cash-on-delivery order. Returns { order, created }: the plain order,
// and created = false when this checkout attempt had already placed it (so the
// emails aren't sent twice).
// items: raw cart lines; address: already validated by parseAddress().
export async function placeOrder({ user, items, address, note, saveAddress, requestId }) {
  const lines = cleanCartItems(items);
  if (lines.length === 0) throw new OrderError("Your cart is empty.", { code: "EMPTY_CART" });

  const client = await getClient();
  const db = client.db(DB_NAME);
  const orders = db.collection(ORDERS);

  // Same checkout attempt sent twice (double click, retry): return the first order
  const earlier = await orders.findOne({ userId: user.id, requestId });
  if (earlier) return { order: toPlainOrder(earlier), created: false };

  // Load the products and build the lines from database data only
  const ids = [...new Set(lines.map((line) => line.productId))].map((id) => new ObjectId(id));
  const products = await db
    .collection(PRODUCTS)
    .find(
      { _id: { $in: ids } },
      { projection: { name: 1, slug: 1, price: 1, images: { $slice: 1 }, variants: 1, isActive: 1 } }
    )
    .toArray();
  const byId = new Map(products.map((p) => [p._id.toString(), p]));

  const orderItems = lines.map((line) => {
    const product = byId.get(line.productId);
    const variant = product?.variants.find((v) => v.size === line.size && v.color === line.color);
    if (!product || !product.isActive || !variant) {
      throw new OrderError(
        `${product?.name ?? "A product"} (${line.color} / ${line.size}) is no longer available. Remove it from your cart.`,
        { status: 409, code: "UNAVAILABLE", item: line }
      );
    }
    return {
      productId: product._id,
      slug: product.slug,
      name: product.name,
      image: imageUrl(product.images[0]),
      price: product.price,
      size: line.size,
      color: line.color,
      quantity: line.quantity,
    };
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = shippingFeeFor(address.district, subtotal);
  const now = new Date();
  const day = dhakaDate(now);

  let order;
  const session = client.startSession();
  try {
    await session.withTransaction(async () => {
      // 1. Take the stock. Each update only matches while enough is left.
      for (const item of orderItems) {
        const result = await db.collection(PRODUCTS).updateOne(
          {
            _id: item.productId,
            isActive: true,
            variants: {
              $elemMatch: { size: item.size, color: item.color, stock: { $gte: item.quantity } },
            },
          },
          { $inc: { "variants.$[v].stock": -item.quantity }, $set: { updatedAt: now } },
          { arrayFilters: [{ "v.size": item.size, "v.color": item.color }], session }
        );
        if (result.matchedCount === 0) {
          throw new OrderError(`Not enough stock for ${item.name} (${item.color} / ${item.size}).`, {
            status: 409,
            code: "OUT_OF_STOCK",
            item: {
              productId: item.productId.toString(),
              size: item.size,
              color: item.color,
              name: item.name,
            },
          });
        }
      }

      // 2. Next order number for today
      const counter = await db
        .collection(COUNTERS)
        .findOneAndUpdate(
          { _id: `order-${day}` },
          { $inc: { seq: 1 } },
          { upsert: true, returnDocument: "after", session }
        );

      order = {
        orderNumber: `DRV-${day}-${String(counter.seq).padStart(4, "0")}`,
        userId: user.id,
        customer: { name: user.name, email: user.email },
        items: orderItems,
        shippingAddress: address,
        note: note || null,
        subtotal,
        shippingFee,
        total: subtotal + shippingFee,
        paymentMethod: "cod",
        paymentStatus: "unpaid",
        status: "pending",
        statusHistory: [{ status: "pending", at: now, by: actorOf(user, "customer") }],
        requestId,
        createdAt: now,
        updatedAt: now,
      };

      const errors = validateOrder(order);
      if (errors.length > 0) {
        throw new OrderError("Could not create the order.", { status: 500, code: "INVALID_ORDER" });
      }

      // 3. Save the order
      const { insertedId } = await orders.insertOne(order, { session });
      order._id = insertedId;
    });
  } catch (error) {
    // The same requestId raced in twice: return the order that won
    if (error?.code === 11000) {
      const winner = await orders.findOne({ userId: user.id, requestId });
      if (winner) return { order: toPlainOrder(winner), created: false };
    }
    if (error instanceof OrderError) {
      // Tell the customer how many are left, if any
      if (error.code === "OUT_OF_STOCK") {
        const product = await db.collection(PRODUCTS).findOne(
          { _id: new ObjectId(error.item.productId) },
          { projection: { variants: 1 } }
        );
        error.item.stock =
          product?.variants.find((v) => v.size === error.item.size && v.color === error.item.color)
            ?.stock ?? 0;
        error.message += error.item.stock > 0 ? ` Only ${error.item.stock} left.` : " It is sold out.";
      }
      throw error;
    }
    throw error;
  } finally {
    await session.endSession();
  }

  // Saving the address is a nice-to-have: the order stands even if this fails
  if (saveAddress) {
    try {
      await addAddress(user.id, address);
    } catch (error) {
      console.error("Saving the checkout address failed:", error);
    }
  }

  return { order: toPlainOrder(order), created: true };
}

// A customer cancels their own pending order. The stock goes back, in one
// transaction. Returns the cancelled order.
export async function cancelUserOrder(user, orderId) {
  if (!isObjectIdString(orderId)) throw new OrderError("Order not found.", { status: 404 });

  const client = await getClient();
  const db = client.db(DB_NAME);
  const now = new Date();
  const session = client.startSession();
  let order;

  try {
    await session.withTransaction(async () => {
      order = await db.collection(ORDERS).findOneAndUpdate(
        { _id: new ObjectId(orderId), userId: user.id, status: "pending" },
        {
          $set: { status: "cancelled", cancelledAt: now, updatedAt: now },
          $push: { statusHistory: { status: "cancelled", at: now, by: actorOf(user, "customer") } },
        },
        { returnDocument: "after", session }
      );
      if (!order) {
        throw new OrderError("This order can no longer be cancelled.", { status: 409, code: "NOT_CANCELLABLE" });
      }

      await restockItems(db, order.items, { session, now });
    });
  } finally {
    await session.endSession();
  }

  return toPlainOrder(order);
}

// A user's orders, newest first
export async function getUserOrders(userId, { limit = 50 } = {}) {
  const db = await getDb();
  const orders = await db
    .collection(ORDERS)
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
  return orders.map(toPlainOrder);
}

// One of the user's own orders, or null (also for someone else's order)
export async function getUserOrder(userId, orderId) {
  if (!isObjectIdString(orderId)) return null;
  const db = await getDb();
  const order = await db.collection(ORDERS).findOne({ _id: new ObjectId(orderId), userId });
  return order ? toPlainOrder(order) : null;
}

export async function getUserOrderByNumber(userId, orderNumber) {
  if (typeof orderNumber !== "string" || !/^DRV-\d{8}-\d{4,}$/.test(orderNumber)) return null;
  const db = await getDb();
  const order = await db.collection(ORDERS).findOne({ orderNumber, userId });
  return order ? toPlainOrder(order) : null;
}
