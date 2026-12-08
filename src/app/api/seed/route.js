import { connectDB } from "@/lib/db";
import { SAMPLE_PRODUCTS } from "@/lib/seed-data";
import Product from "@/models/Product";

export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return new Response("Not found", { status: 404 });
  }

  try {
    await connectDB();

    if ((await Product.countDocuments()) > 0) {
      return Response.json({ ok: true, added: 0 });
    }

    const products = await Product.insertMany(SAMPLE_PRODUCTS);
    return Response.json({ ok: true, added: products.length });
  } catch (error) {
    console.error(error);
    return Response.json({ ok: false, error: "Seeding failed" }, { status: 500 });
  }
}