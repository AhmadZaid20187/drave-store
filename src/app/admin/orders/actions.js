"use server";

import { refresh, revalidateTag } from "next/cache";
import { ORDER_STATUSES } from "@/lib/constants";
import { updateOrderStatus } from "@/lib/admin-orders";
import { notifyOrderStatus } from "@/lib/email/order-notify";
import { OrderError } from "@/lib/orders";
import { getAdmin } from "@/lib/session";

// Server actions for /admin/orders. Each one checks the admin role itself:
// a server action can be called directly, without going through the page.

export async function updateOrderStatusAction(payload) {
  const { orderId, from, to } = payload ?? {};
  const admin = await getAdmin();
  if (!admin) return { error: "Only admins can change orders. Please sign in again." };

  if (typeof orderId !== "string" || !ORDER_STATUSES.includes(from) || !ORDER_STATUSES.includes(to)) {
    return { error: "That status change is not allowed." };
  }

  try {
    const order = await updateOrderStatus({ orderId, from, to, admin });
    notifyOrderStatus(order, { cancelledBy: "admin" });
  } catch (error) {
    if (error instanceof OrderError) {
      if (error.code === "CONFLICT") refresh(); // show the order as it is now
      return { error: error.message };
    }
    console.error("Changing order status failed:", error);
    return { error: "Could not update the order. Please try again." };
  }

  if (to === "cancelled") revalidateTag("products", "max"); // stock went back up
  refresh();
  return { ok: true };
}
