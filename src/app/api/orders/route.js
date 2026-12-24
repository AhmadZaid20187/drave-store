import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { parseAddress, parseNote } from "@/lib/address";
import { MAX_CART_LINES, isValidCartItem } from "@/lib/cart";
import { notifyOrderPlaced } from "@/lib/email/order-notify";
import { OrderError, placeOrder } from "@/lib/orders";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSession } from "@/lib/session";

// POST /api/orders: places a cash-on-delivery order for the signed-in user.
// Body: { items: [{ productId, size, color, quantity }], address: {...},
//         note, saveAddress, requestId }
// Any price, name or total sent by the browser is ignored: src/lib/orders.js
// reads them from MongoDB and lowers stock in a transaction.

const noStore = { "Cache-Control": "no-store" };
const REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

function fail(status, error, extra = {}) {
  return NextResponse.json({ error, ...extra }, { status, headers: noStore });
}

export async function POST(request) {
  const session = await getSession();
  if (!session) return fail(401, "Please sign in to place an order.");

  const limited = await checkRateLimit("order", session.user.id);
  if (limited) return limited;

  let body;
  try {
    body = await request.json();
  } catch {
    return fail(400, "Body must be JSON");
  }

  const items = body?.items;
  if (!Array.isArray(items) || items.length === 0) return fail(400, "Your cart is empty.");
  if (items.length > MAX_CART_LINES) return fail(400, `At most ${MAX_CART_LINES} cart lines.`);
  if (!items.every(isValidCartItem)) return fail(400, "Some cart items are not valid.");

  if (typeof body.requestId !== "string" || !REQUEST_ID.test(body.requestId)) {
    return fail(400, "Missing checkout id. Please reload the page.");
  }

  const { address, errors } = parseAddress(body.address);
  const { note, error: noteError } = parseNote(body.note);
  if (noteError) errors.note = noteError;
  if (Object.keys(errors).length > 0) {
    return fail(400, "Please check the delivery details.", { fieldErrors: errors });
  }

  try {
    const { order, created } = await placeOrder({
      user: session.user,
      items,
      address,
      note,
      saveAddress: body.saveAddress === true,
      requestId: body.requestId,
    });

    // Stock changed: product pages refresh in the background on their next visit
    revalidateTag("products", "max");

    // Emails go out after this response; a failed one never affects the order
    if (created) notifyOrderPlaced(order);

    return NextResponse.json(
      { order: { id: order.id, orderNumber: order.orderNumber } },
      { status: 201, headers: noStore }
    );
  } catch (error) {
    if (error instanceof OrderError) {
      return fail(error.status, error.message, { code: error.code, item: error.item });
    }
    console.error("POST /api/orders failed:", error);
    return fail(500, "Could not place the order. Please try again.");
  }
}
