import { APIError } from "better-auth/api";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ORDERS } from "@/models/order";
import { USER_PROFILES } from "@/models/user-profile";

// Rules and cleanup for "Delete account" (/account/profile). Server only.
// Better Auth's delete-user endpoint calls these from src/lib/auth.js:
//   beforeDelete -> assertCanDeleteAccount: refuses with a clear code
//   afterDelete  -> cleanUpDeletedAccount: removes the rest of their data
// Better Auth itself deletes the user, their sign-in account and sessions,
// and clears the session cookie.

// Orders that still need the customer reachable
export const ACTIVE_ORDER_STATUSES = ["pending", "confirmed", "shipped"];

function refuse(code, message) {
  throw new APIError("BAD_REQUEST", { code, message });
}

// For the profile page: why the account can't be deleted yet ("" = it can).
// The same rules run again on the server when deleting.
export async function getDeleteBlockReason(user) {
  if ((user.role ?? "customer") !== "customer") {
    return "Admin accounts can't be deleted here. A super admin must remove your admin access first.";
  }
  const db = await getDb();
  const active = await db
    .collection(ORDERS)
    .countDocuments({ userId: user.id, status: { $in: ACTIVE_ORDER_STATUSES } });
  return active > 0
    ? `You have ${active} ${active === 1 ? "order" : "orders"} still in progress. You can delete your account once ${
        active === 1 ? "it is" : "they are"
      } delivered or cancelled.`
    : "";
}

export async function assertCanDeleteAccount(user) {
  const db = await getDb();
  // Read the role fresh: the session copy could be out of date
  const fresh = await db
    .collection("user")
    .findOne({ _id: ObjectId.isValid(user.id) ? new ObjectId(user.id) : user.id }, { projection: { role: 1 } });
  const role = fresh?.role ?? user.role ?? "customer";
  if (role !== "customer") {
    refuse(
      "ADMIN_CANNOT_DELETE",
      "Admin accounts can't be deleted here. A super admin must remove your admin access first."
    );
  }

  const active = await db
    .collection(ORDERS)
    .countDocuments({ userId: user.id, status: { $in: ACTIVE_ORDER_STATUSES } });
  if (active > 0) {
    refuse(
      "HAS_ACTIVE_ORDERS",
      `You have ${active} ${active === 1 ? "order" : "orders"} still in progress. You can delete your account once ${
        active === 1 ? "it is" : "they are"
      } delivered or cancelled.`
    );
  }
}

// Saved addresses and phone go. Orders stay in the shop's records (delivery,
// returns, accounting) but are no longer linked to any account: userId
// becomes "deleted:<old id>", so nobody can open them from an account again.
export async function cleanUpDeletedAccount(user) {
  try {
    const db = await getDb();
    await Promise.all([
      db.collection(USER_PROFILES).deleteMany({ userId: user.id }),
      db
        .collection(ORDERS)
        .updateMany({ userId: user.id }, { $set: { userId: `deleted:${user.id}`, accountDeletedAt: new Date() } }),
    ]);
  } catch (error) {
    // The account is already gone at this point; log so it can be finished by hand
    console.error(`Cleaning up deleted account ${user.id} failed:`, error);
  }
}
