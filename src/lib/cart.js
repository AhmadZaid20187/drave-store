// Cart rules shared by the browser (CartContext) and the server (/api/cart).
// The browser only keeps productId, size, color and quantity.
// Names, images, prices and stock always come from the server.

export const MAX_LINE_QUANTITY = 20; // per product + size + color
export const MAX_CART_LINES = 50;

const OBJECT_ID = /^[a-f0-9]{24}$/i;
const MAX_TEXT_LENGTH = 40;

// One key per product + size + color, so the same choice adds to one line
export function lineKey({ productId, size, color }) {
  return `${productId}|${size}|${color}`;
}

function isShortText(value) {
  return typeof value === "string" && value.trim() !== "" && value.length <= MAX_TEXT_LENGTH;
}

export function isValidQuantity(value) {
  return Number.isInteger(value) && value >= 1 && value <= MAX_LINE_QUANTITY;
}

// True when an item has exactly the shape the cart allows
export function isValidCartItem(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.productId === "string" &&
    OBJECT_ID.test(item.productId) &&
    isShortText(item.size) &&
    isShortText(item.color) &&
    isValidQuantity(item.quantity)
  );
}

// Keeps only the 4 allowed fields from valid items, and merges duplicate lines.
// Used on whatever was saved in localStorage, which anyone can edit.
export function cleanCartItems(raw) {
  if (!Array.isArray(raw)) return [];

  const lines = new Map();
  for (const item of raw) {
    if (!isValidCartItem(item)) continue;
    const key = lineKey(item);
    const quantity = Math.min(MAX_LINE_QUANTITY, (lines.get(key)?.quantity ?? 0) + item.quantity);
    lines.set(key, {
      productId: item.productId,
      size: item.size,
      color: item.color,
      quantity,
    });
  }
  return [...lines.values()].slice(0, MAX_CART_LINES);
}
