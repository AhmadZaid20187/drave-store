import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import Product from "@/models/Product";

export async function GET() {
  try {
    await connectDB();
    const [products, orders] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
    ]);

    return Response.json({ ok: true, products, orders });
  } catch (error) {
    console.error(error);
    return Response.json(
      { ok: false, error: "Database connection failed" },
      { status: 500 }
    );
  }
}