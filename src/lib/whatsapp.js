import { formatPrice } from "@/lib/format";
import { PAYMENT_LABELS } from "@/lib/order-status";

// WhatsApp ordering: builds wa.me links with a ready-made message.
// The shop's number comes from NEXT_PUBLIC_WHATSAPP_NUMBER (country code, no +
// or spaces, e.g. 8801XXXXXXXXX). It is built into the page code, so changing
// it needs a restart (dev) or a new build. If it is missing or malformed,
// buildWhatsAppLink returns null and the WhatsApp buttons don't show.
// Safe to use in server and client components.

const RAW_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").trim();
export const WHATSAPP_NUMBER = /^\d{8,15}$/.test(RAW_NUMBER) ? RAW_NUMBER : "";

// Every WhatsApp link opens in a new tab without access to this page
export const WHATSAPP_LINK_PROPS = { target: "_blank", rel: "noopener noreferrer" };

export function buildWhatsAppLink(message) {
  if (!WHATSAPP_NUMBER) return null;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

// "৳2,290" -> "2,290 BDT", so the amount reads clearly in any WhatsApp font
const bdt = (amount) => `${formatPrice(amount).replace("৳", "")} BDT`;

export const GENERAL_MESSAGE = "Hi DRAVE, I have a question.";

// Product page: one item the customer wants to order
export function productOrderMessage({ name, size, color, quantity, price, url }) {
  return [
    "Hi DRAVE, I'd like to order:",
    "",
    `*${name}*`,
    `Size: ${size}`,
    `Color: ${color}`,
    `Quantity: ${quantity}`,
    `Price: ${bdt(price)} each${quantity > 1 ? ` (${bdt(price * quantity)} total)` : ""}`,
    "",
    url,
  ].join("\n");
}

// Success page and order page: confirm an order that was placed on the site
export function orderConfirmMessage(order) {
  const a = order.shippingAddress;
  const items = order.items.map(
    (item) => `- ${item.name} (${item.color} / ${item.size}) x${item.quantity}: ${bdt(item.price * item.quantity)}`
  );
  return [
    `Hi DRAVE, I'd like to confirm my order *${order.orderNumber}*.`,
    "",
    ...items,
    "",
    `Delivery: ${order.shippingFee === 0 ? "Free" : bdt(order.shippingFee)}`,
    `Total: ${bdt(order.total)}`,
    `Payment: ${PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}`,
    "",
    `Name: ${a.fullName}`,
    `Phone: ${a.phone}`,
    `Area: ${a.area}, ${a.district}`,
  ].join("\n");
}
