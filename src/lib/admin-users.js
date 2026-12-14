import "server-only";
import { ObjectId } from "mongodb";
import { getClient, getDb } from "@/lib/db";
import { ROLES } from "@/lib/constants";
import { ACTIVITY_LOG, validateActivity } from "@/models/activity-log";
import { USERS, isAssignableRole, roleOf } from "@/models/user";

// Data and rules for /admin/users (super admins only).
// The page and the server actions both call requireSuperAdmin(); the rules
// below are checked here again, on the server, whatever the browser sends:
// - a super admin can't change or block themselves
// - nobody can change or block a super admin from the website
// - the only roles the website can set are customer and admin
// Every change ends the user's sessions (so it applies at once) and is saved
// in the activity log, all in one transaction.

export const USER_PAGE_SIZE = 20;
const SESSIONS = "session"; // Better Auth's session collection
const STATUSES = ["active", "blocked"];

export class UserAdminError extends Error {
  constructor(message, code = "USER_ADMIN_ERROR") {
    super(message);
    this.code = code;
  }
}

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function parseUserFilters(searchParams = {}) {
  const first = (value) => (Array.isArray(value) ? value[0] : value);
  const role = first(searchParams.role);
  const status = first(searchParams.status);
  const page = Number.parseInt(first(searchParams.page) ?? "1", 10);
  return {
    q: (first(searchParams.q) ?? "").trim().slice(0, 60),
    role: ROLES.includes(role) ? role : "",
    status: STATUSES.includes(status) ? status : "",
    page: Number.isInteger(page) && page > 0 ? page : 1,
  };
}

function toPlainUser(user) {
  return {
    id: String(user._id),
    name: user.name ?? "",
    email: user.email,
    role: roleOf(user),
    blocked: user.blocked === true,
    createdAt: user.createdAt?.toISOString() ?? null,
  };
}

// All accounts, newest first, with search (name or email), role and status filters
export async function getAdminUsers({ q, role, status, page }) {
  const db = await getDb();
  const match = {};
  if (q) {
    const pattern = { $regex: escapeRegex(q), $options: "i" };
    match.$or = [{ name: pattern }, { email: pattern }];
  }
  // Accounts made before roles existed have no role field: they are customers
  if (role === "customer") match.role = { $in: ["customer", null] };
  else if (role) match.role = role;
  if (status === "blocked") match.blocked = true;
  if (status === "active") match.blocked = { $ne: true };

  const [result] = await db
    .collection(USERS)
    .aggregate([
      { $match: match },
      {
        $facet: {
          total: [{ $count: "count" }],
          rows: [
            { $sort: { createdAt: -1, _id: -1 } },
            { $skip: (page - 1) * USER_PAGE_SIZE },
            { $limit: USER_PAGE_SIZE },
            { $project: { name: 1, email: 1, role: 1, blocked: 1, createdAt: 1 } },
          ],
        },
      },
    ])
    .toArray();

  const total = result.total[0]?.count ?? 0;
  return {
    users: result.rows.map(toPlainUser),
    page,
    total,
    pages: Math.max(1, Math.ceil(total / USER_PAGE_SIZE)),
  };
}

// Latest activity log entries for the bottom of the Users page
export async function getActivityLog(limit = 30) {
  const db = await getDb();
  const entries = await db.collection(ACTIVITY_LOG).find({}).sort({ at: -1 }).limit(limit).toArray();
  return entries.map((entry) => ({
    id: String(entry._id),
    action: entry.action,
    actor: entry.actor,
    target: entry.target,
    from: entry.from,
    to: entry.to,
    at: entry.at.toISOString(),
  }));
}

function person(user) {
  return { id: String(user._id ?? user.id), name: user.name ?? "", email: user.email };
}

// Shared checks before any change. Returns the target user document.
async function loadTarget(db, actor, userId, session) {
  if (typeof userId !== "string" || !ObjectId.isValid(userId)) {
    throw new UserAdminError("That account doesn't exist.", "NOT_FOUND");
  }
  if (userId === actor.id) {
    throw new UserAdminError("You can't change or block your own account.", "SELF");
  }
  const target = await db.collection(USERS).findOne({ _id: new ObjectId(userId) }, { session });
  if (!target) throw new UserAdminError("That account doesn't exist.", "NOT_FOUND");
  if (roleOf(target) === "superadmin") {
    throw new UserAdminError("Super admins can't be changed from the website.", "PROTECTED");
  }
  return target;
}

// Runs one change: update the user (only if it still looks the way the
// checks saw it), end their sessions, write the log entry
async function applyChange({ actor, userId, makeUpdate }) {
  const client = await getClient();
  const db = await getDb();
  const session = client.startSession();
  let entry;

  try {
    await session.withTransaction(async () => {
      const target = await loadTarget(db, actor, userId, session);
      const { filter, set, log } = makeUpdate(target);
      const now = new Date();

      const result = await db
        .collection(USERS)
        .updateOne({ _id: target._id, role: { $ne: "superadmin" }, ...filter }, { $set: { ...set, updatedAt: now } }, { session });
      if (result.matchedCount === 0) {
        throw new UserAdminError("This account was just changed by someone else. The list has been refreshed.", "CONFLICT");
      }

      await db.collection(SESSIONS).deleteMany({ userId: { $in: [target._id, String(target._id)] } }, { session });

      entry = { ...log, actor: person(actor), target: person(target), at: now };
      const errors = validateActivity(entry);
      if (errors.length > 0) throw new Error(`Invalid activity log entry: ${errors.join(", ")}`);
      await db.collection(ACTIVITY_LOG).insertOne(entry, { session });
    });
  } finally {
    await session.endSession();
  }
  return entry;
}

// customer <-> admin. `to` must be "customer" or "admin"; anything else is refused.
export async function changeUserRole({ actor, userId, to }) {
  if (!isAssignableRole(to)) {
    throw new UserAdminError("That role can't be given from the website.", "BAD_ROLE");
  }
  return applyChange({
    actor,
    userId,
    makeUpdate: (target) => {
      const from = roleOf(target);
      if (from === to) {
        throw new UserAdminError(`This account is already ${to === "admin" ? "an admin" : "a customer"}.`, "NO_CHANGE");
      }
      return {
        // Old accounts with no role field count as customers
        filter: { role: from === "customer" ? { $in: ["customer", null] } : from },
        set: { role: to },
        log: { action: to === "admin" ? "make_admin" : "remove_admin", from, to },
      };
    },
  });
}

// Block or unblock an account. Blocked accounts can't sign in (src/lib/auth.js).
export async function setUserBlocked({ actor, userId, blocked }) {
  if (typeof blocked !== "boolean") throw new UserAdminError("Choose block or unblock.", "BAD_INPUT");
  return applyChange({
    actor,
    userId,
    makeUpdate: (target) => {
      const isBlocked = target.blocked === true;
      if (isBlocked === blocked) {
        throw new UserAdminError(`This account is already ${blocked ? "blocked" : "active"}.`, "NO_CHANGE");
      }
      return {
        filter: { blocked: isBlocked ? true : { $ne: true } },
        set: { blocked },
        log: {
          action: blocked ? "block" : "unblock",
          from: isBlocked ? "blocked" : "active",
          to: blocked ? "blocked" : "active",
        },
      };
    },
  });
}
