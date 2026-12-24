"use server";

import { headers } from "next/headers";
import { refresh, revalidateTag } from "next/cache";
import { auth } from "@/lib/auth";
import { normalizePhone, parseAddress } from "@/lib/address";
import { notifyOrderStatus } from "@/lib/email/order-notify";
import { OrderError, cancelUserOrder } from "@/lib/orders";
import {
  addAddress,
  deleteAddress,
  setDefaultAddress,
  updateAddress,
  updatePhone,
} from "@/lib/profile";
import { getSession } from "@/lib/session";

// Server actions for the account pages. Each one checks the session itself
// (actions can be called directly, not only from our forms) and only ever
// touches the signed-in user's own data. Results: { ok } or { error, fieldErrors }.

async function currentUser() {
  const session = await getSession();
  return session?.user ?? null;
}

const SIGNED_OUT = { error: "Your session has ended. Please sign in again." };
const ADDRESS_ID = /^[a-f0-9]{24}$/i;

// --- Profile ---

export async function updateProfileAction(payload) {
  const { name, phone } = payload ?? {};
  const user = await currentUser();
  if (!user) return SIGNED_OUT;

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanPhone = normalizePhone(phone);
  const fieldErrors = {};
  if (!cleanName) fieldErrors.name = "Please enter your name.";
  else if (cleanName.length > 60) fieldErrors.name = "Name is too long.";
  if (cleanPhone && !/^01[3-9]\d{8}$/.test(cleanPhone)) {
    fieldErrors.phone = "Use an 11-digit Bangladeshi number, like 01712345678.";
  }
  if (Object.keys(fieldErrors).length > 0) return { error: "Please check the form.", fieldErrors };

  if (cleanName !== user.name) {
    await auth.api.updateUser({ body: { name: cleanName }, headers: await headers() });
  }
  await updatePhone(user.id, cleanPhone);

  refresh();
  return { ok: true };
}

// --- Addresses ---

export async function saveAddressAction(payload) {
  const { id, address: raw, makeDefault } = payload ?? {};
  const user = await currentUser();
  if (!user) return SIGNED_OUT;

  const { address, errors } = parseAddress(raw);
  if (Object.keys(errors).length > 0) return { error: "Please check the address.", fieldErrors: errors };

  const result = id
    ? ADDRESS_ID.test(id)
      ? await updateAddress(user.id, id, address, { makeDefault: makeDefault === true })
      : { error: "Address not found." }
    : await addAddress(user.id, address, { makeDefault: makeDefault === true });

  if (result.error) return { error: result.error };
  refresh();
  return { ok: true };
}

export async function deleteAddressAction(id) {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  if (typeof id !== "string" || !ADDRESS_ID.test(id)) return { error: "Address not found." };

  const result = await deleteAddress(user.id, id);
  if (result.error) return { error: result.error };
  refresh();
  return { ok: true };
}

export async function setDefaultAddressAction(id) {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  if (typeof id !== "string" || !ADDRESS_ID.test(id)) return { error: "Address not found." };

  const result = await setDefaultAddress(user.id, id);
  if (result.error) return { error: result.error };
  refresh();
  return { ok: true };
}

// --- Orders ---

// Only works while the order is "pending"; puts the stock back
export async function cancelOrderAction(orderId) {
  const user = await currentUser();
  if (!user) return SIGNED_OUT;
  if (typeof orderId !== "string") return { error: "Order not found." };

  try {
    const order = await cancelUserOrder(user, orderId);
    notifyOrderStatus(order, { cancelledBy: "customer" });
  } catch (error) {
    if (error instanceof OrderError) return { error: error.message };
    console.error("Cancelling order failed:", error);
    return { error: "Could not cancel the order. Please try again." };
  }

  revalidateTag("products", "max"); // stock went back up
  refresh();
  return { ok: true };
}
