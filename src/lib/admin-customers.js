import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { getUserOrders } from "@/lib/orders";
import { getProfile } from "@/lib/profile";
import { ORDERS } from "@/models/order";
import { USER_PROFILES } from "@/models/user-profile";
import { ADMIN_ROLES } from "@/lib/constants";

// Admin side of customers: list with order totals, and one customer's details.
// Server only; callers must check requireAdmin() first.
// Customers are Better Auth users whose role isn't admin or superadmin. Orders and
// profiles store the user id as a string, so lookups compare it as a string.

export const CUSTOMER_PAGE_SIZE = 20;
const USERS = "user";

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseCustomerFilters(searchParams = {}) {
  const first = (value) => (Array.isArray(value) ? value[0] : value);
  const page = Number.parseInt(first(searchParams.page) ?? "1", 10);
  return {
    q: (first(searchParams.q) ?? "").trim().slice(0, 60),
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

// Newest customers first, each with phone, order count and total spent.
// Total spent leaves out cancelled orders. MongoDB does the counting.
export async function getAdminCustomers({ q, page }) {
  const db = await getDb();
  const match = { role: { $nin: ADMIN_ROLES } };
  if (q) {
    const pattern = { $regex: escapeRegex(q), $options: "i" };
    match.$or = [{ name: pattern }, { email: pattern }];
  }

  const [result] = await db
    .collection(USERS)
    .aggregate([
      { $match: match },
      {
        $facet: {
          total: [{ $count: "count" }],
          rows: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: (page - 1) * CUSTOMER_PAGE_SIZE },
            { $limit: CUSTOMER_PAGE_SIZE },
            { $addFields: { uid: { $toString: "$_id" } } },
            {
              $lookup: {
                from: ORDERS,
                let: { uid: "$uid" },
                pipeline: [
                  { $match: { $expr: { $eq: ["$userId", "$$uid"] } } },
                  {
                    $group: {
                      _id: null,
                      orders: { $sum: 1 },
                      spent: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$total"] } },
                      lastOrderAt: { $max: "$createdAt" },
                    },
                  },
                ],
                as: "stats",
              },
            },
            {
              $lookup: {
                from: USER_PROFILES,
                localField: "uid",
                foreignField: "userId",
                as: "profile",
                pipeline: [{ $project: { phone: 1, addresses: 1 } }],
              },
            },
            {
              $project: {
                _id: 0,
                id: "$uid",
                name: 1,
                email: 1,
                createdAt: 1,
                orders: { $ifNull: [{ $first: "$stats.orders" }, 0] },
                spent: { $ifNull: [{ $first: "$stats.spent" }, 0] },
                lastOrderAt: { $first: "$stats.lastOrderAt" },
                // Profile phone, or else the first saved address's phone
                phone: {
                  $let: {
                    vars: { p: { $first: "$profile" } },
                    in: {
                      $cond: [
                        { $gt: [{ $strLenCP: { $ifNull: ["$$p.phone", ""] } }, 0] },
                        "$$p.phone",
                        { $first: { $ifNull: ["$$p.addresses.phone", []] } },
                      ],
                    },
                  },
                },
              },
            },
          ],
        },
      },
    ])
    .toArray();

  const total = result.total[0]?.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / CUSTOMER_PAGE_SIZE));
  return {
    customers: result.rows.map((c) => ({ ...c, phone: typeof c.phone === "string" && c.phone ? c.phone : null })),
    total,
    page: Math.min(page, pages),
    pages,
  };
}

// One customer with their orders and saved addresses, or null
export async function getAdminCustomer(id) {
  if (typeof id !== "string" || !/^[a-f0-9]{24}$/i.test(id)) return null;
  const db = await getDb();
  const user = await db.collection(USERS).findOne(
    { _id: new ObjectId(id) },
    { projection: { name: 1, email: 1, role: 1, createdAt: 1, emailVerified: 1 } }
  );
  if (!user) return null;

  const [orders, profile, [stats]] = await Promise.all([
    getUserOrders(id, { limit: 100 }),
    getProfile(id),
    db
      .collection(ORDERS)
      .aggregate([
        { $match: { userId: id } },
        {
          $group: {
            _id: null,
            orders: { $sum: 1 },
            spent: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 0, "$total"] } },
          },
        },
      ])
      .toArray(),
  ]);

  return {
    id,
    name: user.name,
    email: user.email,
    role: user.role ?? "customer",
    createdAt: user.createdAt,
    phone: profile.phone || null,
    addresses: profile.addresses,
    orders, // newest 100
    orderCount: stats?.orders ?? 0,
    spent: stats?.spent ?? 0,
  };
}
