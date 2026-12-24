"use server";

import { revalidatePath } from "next/cache";
import { UserAdminError, changeUserRole, setUserBlocked } from "@/lib/admin-users";
import { requireSuperAdmin } from "@/lib/session";

// Server actions for /admin/users. Each one calls requireSuperAdmin() itself,
// because a server action can be called without opening the page. The rules
// (not yourself, not a super admin, only customer/admin) are checked again in
// src/lib/admin-users.js.

function refresh() {
  revalidatePath("/admin/users");
  revalidatePath("/admin/customers", "layout");
  revalidatePath("/admin");
}

async function run(change, successMessage) {
  const actor = await requireSuperAdmin();
  try {
    const entry = await change(actor);
    refresh();
    return { ok: true, message: successMessage(entry) };
  } catch (error) {
    if (error instanceof UserAdminError) {
      if (error.code === "CONFLICT") refresh();
      return { error: error.message, code: error.code };
    }
    console.error("User change failed:", error?.message ?? error);
    return { error: "Couldn't save the change. Please try again." };
  }
}

// to: "admin" (make admin) or "customer" (remove admin)
export async function changeRoleAction(payload) {
  const { userId, to } = payload ?? {};
  return run(
    (actor) => changeUserRole({ actor, userId, to }),
    (entry) =>
      to === "admin"
        ? `${entry.target.name || entry.target.email} is now an admin and was signed out everywhere.`
        : `${entry.target.name || entry.target.email} is a customer again and was signed out everywhere.`
  );
}

export async function setBlockedAction(payload) {
  const { userId, blocked } = payload ?? {};
  return run(
    (actor) => setUserBlocked({ actor, userId, blocked }),
    (entry) =>
      blocked
        ? `${entry.target.name || entry.target.email} is blocked and was signed out everywhere.`
        : `${entry.target.name || entry.target.email} can sign in again.`
  );
}
