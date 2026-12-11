import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { ADDRESS_FIELDS, sameAddress } from "@/lib/address";
import { MAX_ADDRESSES, USER_PROFILES } from "@/models/user-profile";

// The signed-in user's shop profile: phone and saved addresses.
// The profile document is created the first time something is saved.
// Callers must check the user first; every function is scoped to one userId.

async function profiles() {
  return (await getDb()).collection(USER_PROFILES);
}

function pickAddress(address) {
  return Object.fromEntries(ADDRESS_FIELDS.map((field) => [field, address[field]]));
}

// { phone, addresses } as plain objects (default address first)
export async function getProfile(userId) {
  const doc = await (await profiles()).findOne({ userId });
  const addresses = (doc?.addresses ?? [])
    .map((a) => ({ id: a.id, ...pickAddress(a), isDefault: Boolean(a.isDefault) }))
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
  return { phone: doc?.phone ?? "", addresses };
}

async function saveAddresses(userId, addresses) {
  const now = new Date();
  await (await profiles()).updateOne(
    { userId },
    {
      $set: { addresses, updatedAt: now },
      $setOnInsert: { userId, createdAt: now },
    },
    { upsert: true }
  );
}

// Exactly one default (the first one if none is marked)
function withOneDefault(addresses, defaultId) {
  const id = defaultId ?? addresses.find((a) => a.isDefault)?.id ?? addresses[0]?.id;
  return addresses.map((a) => ({ ...a, isDefault: a.id === id }));
}

// Adds an address (an exact duplicate is not saved twice).
// Returns { id } or { error }.
export async function addAddress(userId, address, { makeDefault = false } = {}) {
  const { addresses } = await getProfile(userId);

  const existing = addresses.find((a) => sameAddress(a, address));
  if (existing) {
    if (makeDefault) await saveAddresses(userId, withOneDefault(addresses, existing.id));
    return { id: existing.id };
  }
  if (addresses.length >= MAX_ADDRESSES) {
    return { error: `You can save up to ${MAX_ADDRESSES} addresses. Delete one first.` };
  }

  const id = new ObjectId().toString();
  const next = [...addresses, { id, ...pickAddress(address), isDefault: false }];
  await saveAddresses(userId, withOneDefault(next, makeDefault ? id : undefined));
  return { id };
}

export async function updateAddress(userId, id, address, { makeDefault = false } = {}) {
  const { addresses } = await getProfile(userId);
  if (!addresses.some((a) => a.id === id)) return { error: "Address not found." };

  const next = addresses.map((a) => (a.id === id ? { ...a, ...pickAddress(address) } : a));
  await saveAddresses(userId, withOneDefault(next, makeDefault ? id : undefined));
  return { id };
}

export async function deleteAddress(userId, id) {
  const { addresses } = await getProfile(userId);
  if (!addresses.some((a) => a.id === id)) return { error: "Address not found." };

  await saveAddresses(userId, withOneDefault(addresses.filter((a) => a.id !== id)));
  return { id };
}

export async function setDefaultAddress(userId, id) {
  const { addresses } = await getProfile(userId);
  if (!addresses.some((a) => a.id === id)) return { error: "Address not found." };

  await saveAddresses(userId, withOneDefault(addresses, id));
  return { id };
}

// phone: a normalized 01XXXXXXXXX number, or "" to remove it
export async function updatePhone(userId, phone) {
  const now = new Date();
  await (await profiles()).updateOne(
    { userId },
    {
      $set: { phone: phone || null, updatedAt: now },
      $setOnInsert: { userId, addresses: [], createdAt: now },
    },
    { upsert: true }
  );
}
