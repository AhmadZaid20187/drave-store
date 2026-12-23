import { formatDateTime, formatPrice } from "@/lib/format";
import { amountToCollect } from "@/lib/invoice";
import { PAYMENT_LABELS } from "@/lib/order-status";
import { isInsideDhaka } from "@/lib/shipping";
import { SITE } from "@/lib/site";
import { getSiteUrl } from "@/lib/site-url";
import { GENERAL_MESSAGE, buildWhatsAppLink } from "@/lib/whatsapp";
import { button, divider, emailLayout, esc, paragraph, smallLabel } from "./layout";

// The order emails: words and HTML only, no sending (see order-notify.js).
// Each function takes a plain order (toPlainOrder) and returns
// { subject, text, html }. The text version is for mail apps without HTML.

const cell = "padding:10px 0;border-bottom:1px solid #E5E5E5;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#0A0A0A;vertical-align:top";
const sum = "padding:6px 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#404040";
const total = "padding:12px 0 6px;font-family:Arial,Helvetica,sans-serif;font-size:17px;font-weight:bold;color:#0A0A0A";

const paymentLabel = (order) => PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod;
const shippingLabel = (order) => (order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee));

// --- Blocks shared by the emails ---

function itemsHtml(order) {
  const items = order.items
    .map(
      (item) => `<tr>
<td style="${cell}"><strong>${esc(item.name)}</strong><br><span style="color:#737373">${esc(item.size)} / ${esc(item.color)} &times; ${item.quantity}</span></td>
<td align="right" style="${cell};white-space:nowrap;padding-left:12px">${formatPrice(item.price * item.quantity)}</td>
</tr>`
    )
    .join("\n");
  const row = (name, value, style) => `<tr><td style="${style}">${name}</td><td align="right" style="${style};white-space:nowrap">${value}</td></tr>`;

  return `${smallLabel(`Order ${order.orderNumber}`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;border-top:1px solid #0A0A0A">
${items}
${row("Subtotal", formatPrice(order.subtotal), `${sum};padding-top:14px`)}
${row("Shipping fee", shippingLabel(order), sum)}
${row("Total", formatPrice(order.total), total)}
</table>`;
}

function itemsText(order) {
  return [
    `Order ${order.orderNumber}`,
    ...order.items.map(
      (item) => `- ${item.name} (${item.size} / ${item.color}) x ${item.quantity}: ${formatPrice(item.price * item.quantity)}`
    ),
    `Subtotal: ${formatPrice(order.subtotal)}`,
    `Shipping fee: ${shippingLabel(order)}`,
    `Total: ${formatPrice(order.total)}`,
  ].join("\n");
}

const addressLines = ({ shippingAddress: a }) => [a.fullName, a.phone, `${a.address}, ${a.area}, ${a.district}`];

const addressHtml = (order) => smallLabel("Deliver to") + paragraph(addressLines(order).map(esc).join("<br>"));

function contactFooter() {
  const whatsapp = buildWhatsAppLink(GENERAL_MESSAGE);
  const contact = [
    whatsapp && `<a href="${esc(whatsapp)}" style="color:#0A0A0A">WhatsApp</a>`,
    SITE.email && `<a href="mailto:${esc(SITE.email)}" style="color:#0A0A0A">${esc(SITE.email)}</a>`,
    SITE.phone && esc(SITE.phone),
  ].filter(Boolean);
  return [contact.length > 0 && `Questions? ${contact.join(" &middot; ")}`, [SITE.name, SITE.address].filter(Boolean).map(esc).join(", ")]
    .filter(Boolean)
    .join("<br>");
}

// --- To the customer ---

export function orderPlacedEmail(order) {
  const invoiceUrl = `${getSiteUrl()}/account/orders/${order.id}/invoice`;
  const intro = "We have your order. We may call you to confirm it before we ship it.";
  const payment = `${paymentLabel(order)}: please pay ${formatPrice(amountToCollect(order))} when it arrives.`;

  return {
    subject: `Order placed: ${order.orderNumber}`,
    text: [
      `Hi ${order.customer.name},`,
      `Thank you. ${intro}`,
      itemsText(order),
      `Deliver to:\n${addressLines(order).join("\n")}`,
      `Payment: ${payment}`,
      `View invoice: ${invoiceUrl}`,
      SITE.name,
    ].join("\n\n"),
    html: emailLayout({
      title: "Thank you for your order",
      preview: `${order.orderNumber}, total ${formatPrice(order.total)}`,
      body: [
        paragraph(`Hi ${esc(order.customer.name)},`),
        paragraph(esc(intro)),
        itemsHtml(order),
        addressHtml(order),
        smallLabel("Payment") + paragraph(esc(payment)),
        button("View invoice", invoiceUrl),
      ].join("\n"),
      footer: contactFooter(),
    }),
  };
}

// What each status email says. `cancelledBy` is "customer" or "admin".
function statusWords(order, cancelledBy) {
  const { insideDhaka, outsideDhaka } = SITE.deliveryDays;
  const days = isInsideDhaka(order.shippingAddress.district) ? insideDhaka : outsideDhaka;
  const due = amountToCollect(order);

  switch (order.status) {
    case "confirmed":
      return {
        subject: "Order confirmed",
        title: "Your order is confirmed",
        lines: [`We are getting it ready. Delivery usually takes ${days} working days from now.`],
      };
    case "shipped":
      return {
        subject: "Order shipped",
        title: "Your order is on its way",
        lines: [
          "The delivery person will call the phone number on your order, so please keep your phone on.",
          due > 0 && `Please keep ${formatPrice(due)} ready in cash.`,
        ],
      };
    case "delivered":
      return {
        subject: "Order delivered",
        title: "Your order was delivered",
        lines: [
          `Thank you for choosing ${SITE.name}. We hope you love it.`,
          `Something not right? You can ask for a return or exchange within ${SITE.returnDays} days. Items must be unworn, with the tags on.`,
        ],
        link: { label: "Returns and exchanges", path: "/returns" },
      };
    case "cancelled":
      return {
        subject: "Order cancelled",
        title: "Your order was cancelled",
        lines: [
          cancelledBy === "customer"
            ? "You cancelled this order. If that wasn't you, please message us."
            : "We had to cancel this order. If you have a question about it, please message us.",
          order.paymentStatus === "unpaid" && "You have nothing to pay.",
        ],
        link: { label: "Back to the shop", path: "/shop" },
      };
    default:
      return null; // "pending" has its own email: orderPlacedEmail
  }
}

// null when the status has no email
export function orderStatusEmail(order, { cancelledBy } = {}) {
  const words = statusWords(order, cancelledBy);
  if (!words) return null;

  const lines = words.lines.filter(Boolean);
  const link = words.link ?? { label: "View order", path: `/account/orders/${order.id}` };
  const url = `${getSiteUrl()}${link.path}`;

  return {
    subject: `${words.subject}: ${order.orderNumber}`,
    text: [`Hi ${order.customer.name},`, `${words.title}.`, ...lines, itemsText(order), `${link.label}: ${url}`, SITE.name].join("\n\n"),
    html: emailLayout({
      title: words.title,
      preview: `${order.orderNumber}. ${lines[0]}`,
      body: [
        paragraph(`Hi ${esc(order.customer.name)},`),
        ...lines.map((line) => paragraph(esc(line))),
        button(link.label, url),
        divider,
        itemsHtml(order),
      ].join("\n"),
      footer: contactFooter(),
    }),
  };
}

// --- To the shop ---

export function newOrderAdminEmail(order) {
  const url = `${getSiteUrl()}/admin/orders/${order.id}`;
  const { shippingAddress: address, customer } = order;
  const placed = `Placed ${formatDateTime(order.createdAt)} by ${customer.name} (${customer.email}).`;

  return {
    subject: `New order ${order.orderNumber}: ${formatPrice(order.total)}, ${address.district}`,
    text: [
      placed,
      itemsText(order),
      `Deliver to:\n${addressLines(order).join("\n")}`,
      order.note && `Note: ${order.note}`,
      `Payment: ${paymentLabel(order)}`,
      `Open order: ${url}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    html: emailLayout({
      title: "New order",
      preview: `${address.fullName}, ${address.phone}`,
      body: [
        paragraph(esc(placed)),
        button("Open order", url),
        itemsHtml(order),
        addressHtml(order),
        order.note ? smallLabel("Note") + paragraph(esc(order.note)) : "",
        smallLabel("Payment") + paragraph(esc(paymentLabel(order))),
        `<p style="margin:0"><a href="tel:${esc(address.phone)}" style="font-family:Arial,Helvetica,sans-serif;font-size:15px;color:#0A0A0A">Call ${esc(address.phone)}</a></p>`,
      ].join("\n"),
      footer: "Sent to the shop for every new order.",
    }),
  };
}
