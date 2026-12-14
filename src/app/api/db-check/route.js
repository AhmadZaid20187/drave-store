import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { getAdmin } from "@/lib/session";
import { PRODUCTS } from "@/models/product";

// GET /api/db-check: confirms the app can reach MongoDB.
// Returns { ok: true, products: <count> } or a 500 without leaking details.
// Development: open to anyone. Live site: admins only; everyone else gets a
// plain 404, so the route doesn't advertise itself.
export async function GET() {
  // Run on every request instead of being prerendered at build time
  await connection();

  if (process.env.NODE_ENV === "production" && !(await getAdmin())) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  try {
    const db = await getDb();
    const products = await db.collection(PRODUCTS).countDocuments();

    return Response.json({ ok: true, products });
  } catch (error) {
    console.error("db-check failed:", error?.message ?? error);
    return Response.json({ ok: false, error: "Database connection failed" }, { status: 500 });
  }
}
