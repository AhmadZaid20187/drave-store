import "server-only";
import { ObjectId } from "mongodb";
import { DB_NAME, getClient, getDb } from "@/lib/db";
import { ADMIN_ROLES, ORDER_STATUSES } from "@/lib/constants";
import { normalizePhone } from "@/lib/address";
import { canMoveTo } from "@/lib/order-status";
import { OrderError, actorOf, restockItems, toPlainOrder } from "@/lib/orders";
import { ORDERS } from "@/models/order";
import { PRODUCTS } from "@/models/product";

// Admin side of orders: dashboard numbers, the order list and status changes.
// Server only. Every page and action that calls these must check
// requireAdmin()/getAdmin() first.

export const ADMIN_PAGE_SIZE = 20;
export const LOW_STOCK_LIMIT = 5;
const SALES_DAYS = 30;
const TZ = "Asia/Dhaka";
const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000; // Bangladesh is UTC+6 all year

// "2026-12-11" in Dhaka time
function dhakaDay(date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(date);
}

// The moment Dhaka's day starts, `daysAgo` days before today
function startOfDhakaDay(daysAgo = 0) {
  const start = new Date(`${dhakaDay(new Date())}T00:00:00.000Z`).getTime() - DHAKA_OFFSET_MS;
  return new Date(start - daysAgo * 24 * 60 * 60 * 1000);
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// --- Dashboard ---

export async function getDashboardStats() {
  const db = await getDb();
  const today = startOfDhakaDay(0);
  const salesFrom = startOfDhakaDay(SALES_DAYS - 1);

  // One pass over orders, several answers (MongoDB does the math)
  const [orderFacets, lowStock, customers] = await Promise.all([
    db
      .collection(ORDERS)
      .aggregate([
        {
          $facet: {
            revenue: [
              { $match: { status: { $ne: "cancelled" } } },
              { $group: { _id: null, total: { $sum: "$total" }, count: { $sum: 1 } } },
            ],
            today: [{ $match: { createdAt: { $gte: today } } }, { $count: "count" }],
            pending: [{ $match: { status: "pending" } }, { $count: "count" }],
            sales: [
              { $match: { createdAt: { $gte: salesFrom }, status: { $ne: "cancelled" } } },
              {
                $group: {
                  _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: TZ } },
                  total: { $sum: "$total" },
                  orders: { $sum: 1 },
                },
              },
              { $sort: { _id: 1 } },
            ],
            latest: [{ $sort: { createdAt: -1 } }, { $limit: 5 }],
          },
        },
      ])
      .next(),
    db
      .collection(PRODUCTS)
      .aggregate([
        { $match: { isActive: true } },
        { $unwind: "$variants" },
        { $match: { "variants.stock": { $lte: LOW_STOCK_LIMIT } } },
        {
          $project: {
            _id: 0,
            productId: { $toString: "$_id" },
            name: 1,
            slug: 1,
            size: "$variants.size",
            color: "$variants.color",
            stock: "$variants.stock",
          },
        },
        { $sort: { stock: 1, name: 1 } },
        { $limit: 12 },
      ])
      .toArray(),
    db.collection("user").countDocuments({ role: { $nin: ADMIN_ROLES } }),
  ]);

  // Fill the days without sales with 0 so the chart has all 30 bars
  const byDay = new Map(orderFacets.sales.map((d) => [d._id, d]));
  const sales = Array.from({ length: SALES_DAYS }, (_, i) => {
    const day = dhakaDay(startOfDhakaDay(SALES_DAYS - 1 - i));
    return { day, total: byDay.get(day)?.total ?? 0, orders: byDay.get(day)?.orders ?? 0 };
  });

  return {
    revenue: orderFacets.revenue[0]?.total ?? 0,
    paidOrders: orderFacets.revenue[0]?.count ?? 0,
    ordersToday: orderFacets.today[0]?.count ?? 0,
    pendingOrders: orderFacets.pending[0]?.count ?? 0,
    customers,
    sales,
    latestOrders: orderFacets.latest.map(toPlainOrder),
    lowStock,
  };
}

// --- Order list ---

// Reads the order list filters from the URL. Anything unknown is dropped.
export function parseOrderFilters(searchParams = {}) {
  const first = (value) => (Array.isArray(value) ? value[0] : value);
  const status = first(searchParams.status);
  const q = (first(searchParams.q) ?? "").trim().slice(0, 40);
  const page = Number.parseInt(first(searchParams.page) ?? "1", 10);
  return {
    status: ORDER_STATUSES.includes(status) ? status : "",
    q,
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

// Orders newest first, filtered by status and by order number or phone
export async function getAdminOrders({ status, q, page }) {
  const db = await getDb();
  const filter = {};
  if (status) filter.status = status;

  if (q) {
    const or = [{ orderNumber: { $regex: escapeRegex(q), $options: "i" } }];
    const phone = normalizePhone(q);
    if (/^\d{3,}$/.test(phone)) {
      or.push({ "shippingAddress.phone": { $regex: escapeRegex(phone) } });
    }
    filter.$or = or;
  }

  const total = await db.collection(ORDERS).countDocuments(filter);
  const pages = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const current = Math.min(page, pages);

  const orders = await db
    .collection(ORDERS)
    .find(filter)
    .sort({ createdAt: -1 })
    .skip((current - 1) * ADMIN_PAGE_SIZE)
    .limit(ADMIN_PAGE_SIZE)
    .toArray();

  return { orders: orders.map(toPlainOrder), total, page: current, pages };
}

// Any order by id, or null
export async function getAdminOrder(orderId) {
  if (typeof orderId !== "string" || !/^[a-f0-9]{24}$/i.test(orderId)) return null;
  const db = await getDb();
  const order = await db.collection(ORDERS).findOne({ _id: new ObjectId(orderId) });
  return order ? toPlainOrder(order) : null;
}

// --- Status changes ---

// Moves an order one allowed step (see ADMIN_TRANSITIONS).
// - cancelled: the stock goes back, in the same transaction
// - delivered + cash on delivery: the money was collected, so paymentStatus = "paid"
// `from` is the status the admin saw; if someone changed it meanwhile, nothing happens.
export async function updateOrderStatus({ orderId, from, to, admin }) {
  if (typeof orderId !== "string" || !/^[a-f0-9]{24}$/i.test(orderId)) {
    throw new OrderError("Order not found.", { status: 404, code: "NOT_FOUND" });
  }
  if (!canMoveTo(from, to)) {
    throw new OrderError(`An order can't go from ${from} to ${to}.`, { status: 409, code: "BAD_STEP" });
  }

  const client = await getClient();
  const db = client.db(DB_NAME);
  const now = new Date();
  const session = client.startSession();

  try {
    await session.withTransaction(async () => {
      const set = { status: to, updatedAt: now };
      if (to === "cancelled") set.cancelledAt = now;

      const order = await db.collection(ORDERS).findOneAndUpdate(
        { _id: new ObjectId(orderId), status: from },
        { $set: set, $push: { statusHistory: { status: to, at: now, by: actorOf(admin, "admin") } } },
        { returnDocument: "after", session }
      );
      if (!order) {
        throw new OrderError("This order was changed by someone else. Reload and try again.", {
          status: 409,
          code: "CONFLICT",
        });
      }

      if (to === "cancelled") await restockItems(db, order.items, { session, now });

      if (to === "delivered" && order.paymentMethod === "cod") {
        await db
          .collection(ORDERS)
          .updateOne({ _id: order._id }, { $set: { paymentStatus: "paid", paidAt: now } }, { session });
      }
    });
  } finally {
    await session.endSession();
  }
}
