import "server-only";
import { after } from "next/server";
import { SITE } from "@/lib/site";
import { newOrderAdminEmail, orderPlacedEmail, orderStatusEmail } from "./order-templates";
import { sendEmail } from "./send";

// Sends the order emails. Call these only after the order is saved.
//
// after() runs the sending once the response has gone out, so nobody waits for
// it. Nothing here can break an order: every error is caught and logged, both
// while writing the email and while sending it.

// New orders go to the shop's address in src/lib/site.js. Until that is filled
// in, to the Gmail inbox the site sends from.
function shopInbox() {
  return SITE.email || process.env.GMAIL_USER || "";
}

function inBackground(orderNumber, task) {
  const report = (error) => console.error(`Order emails for ${orderNumber} failed:`, error);
  try {
    after(async () => {
      try {
        await task();
      } catch (error) {
        report(error);
      }
    });
  } catch (error) {
    report(error);
  }
}

// A new order: one email to the customer, one to the shop. They are written and
// sent apart, so a problem with one doesn't stop the other.
export function notifyOrderPlaced(order) {
  inBackground(order.orderNumber, () => sendEmail({ to: order.customer.email, ...orderPlacedEmail(order) }));
  inBackground(order.orderNumber, async () => {
    const to = shopInbox();
    if (!to) return console.error(`New order ${order.orderNumber}: no shop email. Fill in SITE.email in src/lib/site.js`);
    await sendEmail({ to, replyTo: order.customer.email, ...newOrderAdminEmail(order) });
  });
}

// The order was confirmed, shipped, delivered or cancelled.
// cancelledBy: "customer" or "admin", only for cancelled orders
export function notifyOrderStatus(order, { cancelledBy } = {}) {
  inBackground(order.orderNumber, async () => {
    const email = orderStatusEmail(order, { cancelledBy });
    if (email) await sendEmail({ to: order.customer.email, ...email });
  });
}
