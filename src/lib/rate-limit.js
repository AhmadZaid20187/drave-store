import "server-only";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

// Rate limits, counted in MongoDB. Vercel runs many short-lived copies of the
// app, so counting in memory would not work there.
//
// Two parts:
// - AUTH_RATE_LIMIT: settings for Better Auth's own limiter (sign in, sign up,
//   forgot password), used in src/lib/auth.js. It counts per IP address in the
//   "rateLimit" collection, and makes its index and removes old rows itself.
// - checkRateLimit(): our small limiter for other routes. It counts per user in
//   "apiRateLimits"; MongoDB deletes old counters (TTL index).

// --- Better Auth ---

// window is in seconds and starts again after each allowed try. Many phones in
// Bangladesh share one IP address (mobile networks), so don't make these too low.
export const AUTH_RATE_LIMIT = {
  enabled: true, // in development too, so it can be tested
  storage: "database",
  modelName: "rateLimit",
  window: 60,
  max: 100,
  customRules: {
    "/sign-in/email": { window: 5 * 60, max: 10 },
    "/sign-up/email": { window: 10 * 60, max: 10 },
    "/request-password-reset": { window: 15 * 60, max: 5 },
    "/reset-password": { window: 15 * 60, max: 10 },
    "/delete-user": { window: 15 * 60, max: 5 }, // asks for the password
    "/get-session": false, // read by every page, nothing to guess
  },
};

// --- Our own routes ---

const API_RATE_LIMITS = "apiRateLimits";

export const RATE_LIMITS = {
  order: {
    window: 10 * 60,
    max: 10,
    message: "You've tried to place too many orders in a short time.",
  },
  upload: {
    window: 10 * 60,
    max: 100,
    message: "That's a lot of uploads in a short time.",
  },
};

// The TTL index deletes a counter once its expiresAt has passed. Made once per
// running copy of the app (MongoDB skips an index that already exists). If it
// fails, the next request tries again.
let indexReady;

function ensureIndex() {
  indexReady ??= createIndex().catch((error) => {
    indexReady = undefined;
    console.error("Creating the rate limit index failed:", error);
  });
  return indexReady;
}

async function createIndex() {
  const db = await getDb();
  await db.collection(API_RATE_LIMITS).createIndex({ expiresAt: 1 }, { name: "expire", expireAfterSeconds: 0 });
}

// Counts one request. Returns null when it's allowed, or a 429 response to send
// back. name: a key of RATE_LIMITS; userId: the signed-in user.
// If the database fails here the request goes on: a broken counter must not
// stop orders.
export async function checkRateLimit(name, userId) {
  const { window, max, message } = RATE_LIMITS[name];
  const windowMs = window * 1000;
  const now = Date.now();
  const start = Math.floor(now / windowMs) * windowMs;
  const end = start + windowMs;

  try {
    await ensureIndex();
    const count = await countRequest(`${name}:${userId}:${start}`, new Date(end));
    if (count <= max) return null;
  } catch (error) {
    console.error(`Rate limit "${name}" failed:`, error);
    return null;
  }

  const seconds = Math.max(1, Math.ceil((end - now) / 1000));
  const minutes = Math.ceil(seconds / 60);
  return NextResponse.json(
    { error: `${message} Please try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`, code: "RATE_LIMITED" },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(seconds) } }
  );
}

// Adds 1 and returns the new count, in one step, so requests can't slip past together
async function countRequest(key, expiresAt, retry = true) {
  const db = await getDb();
  try {
    const row = await db
      .collection(API_RATE_LIMITS)
      .findOneAndUpdate(
        { _id: key },
        { $inc: { count: 1 }, $setOnInsert: { expiresAt } },
        { upsert: true, returnDocument: "after" }
      );
    return row.count;
  } catch (error) {
    // Two first requests at the same moment: one creates the row, the other tries again
    if (error?.code === 11000 && retry) return countRequest(key, expiresAt, false);
    throw error;
  }
}
