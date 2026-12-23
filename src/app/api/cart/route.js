import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { MAX_CART_LINES, isValidCartItem } from "@/lib/cart";
import { PRODUCTS } from "@/models/product";
import { imageUrl } from "@/lib/images";

// POST /api/cart
// Body: { items: [{ productId, size, color, quantity }] }
// Returns every line with the current name, slug, image, price and stock from
// MongoDB, plus the subtotal of the lines that can be bought. Always fresh
// (never cached), because stock changes. Prices never come from the browser.

const noStore = { "Cache-Control": "no-store" };

function badRequest(error) {
  return NextResponse.json({ error }, { status: 400, headers: noStore });
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return badRequest("Body must be JSON");
  }

  const items = body?.items;
  if (!Array.isArray(items)) return badRequest("items must be an array");
  if (items.length > MAX_CART_LINES) return badRequest(`At most ${MAX_CART_LINES} lines`);
  const invalid = items.findIndex((item) => !isValidCartItem(item));
  if (invalid !== -1) {
    return badRequest(
      `Item ${invalid + 1} is invalid: needs a product id, size, color and a whole quantity from 1 to 20`
    );
  }

  if (items.length === 0) {
    return NextResponse.json({ items: [], subtotal: 0, itemCount: 0 }, { headers: noStore });
  }

  try {
    const ids = [...new Set(items.map((item) => item.productId))].map((id) => new ObjectId(id));
    const db = await getDb();
    const products = await db
      .collection(PRODUCTS)
      .find(
        { _id: { $in: ids } },
        {
          projection: {
            name: 1,
            slug: 1,
            price: 1,
            images: { $slice: 1 },
            variants: 1,
            isActive: 1,
          },
        }
      )
      .toArray();
    const byId = new Map(products.map((p) => [p._id.toString(), p]));

    let subtotal = 0;
    let itemCount = 0;

    const lines = items.map(({ productId, size, color, quantity }) => {
      const base = { productId, size, color, quantity };
      const product = byId.get(productId);

      if (!product || !product.isActive) {
        return { ...base, available: false, reason: "This product is no longer available" };
      }

      const variant = product.variants.find((v) => v.size === size && v.color === color);
      const details = {
        name: product.name,
        slug: product.slug,
        image: imageUrl(product.images[0]),
        price: product.price,
      };

      if (!variant) {
        return {
          ...base,
          ...details,
          available: false,
          reason: "This size or color is no longer available",
        };
      }

      const lineTotal = product.price * quantity;
      subtotal += lineTotal;
      itemCount += quantity;

      return {
        ...base,
        ...details,
        available: true,
        stock: variant.stock,
        lineTotal,
        exceedsStock: quantity > variant.stock,
      };
    });

    return NextResponse.json({ items: lines, subtotal, itemCount }, { headers: noStore });
  } catch (error) {
    console.error("POST /api/cart failed:", error);
    return NextResponse.json(
      { error: "Could not load the cart. Please try again." },
      { status: 500, headers: noStore }
    );
  }
}
