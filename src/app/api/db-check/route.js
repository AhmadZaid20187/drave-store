import { connection } from "next/server";
import { getDb } from "@/lib/db";
import { PRODUCTS } from "@/models/product";

// GET /api/db-check: confirms the app can reach MongoDB.
// Returns { ok: true, products: <count> } or a 500 without leaking details.
export async function GET() {
  // Run on every request instead of being prerendered at build time
  await connection();

  try {
    const db = await getDb();
    const products = await db.collection(PRODUCTS).countDocuments();

    return Response.json({ ok: true, products });
  } catch (error) {
    console.error(error);
    return Response.json(
      { ok: false, error: "Database connection failed" },
      { status: 500 }
    );
  }
}
