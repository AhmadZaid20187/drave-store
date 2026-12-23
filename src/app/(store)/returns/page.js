import Link from "next/link";
import LegalPage from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

// /returns: return, exchange and refund rules. The number of days and the
// refund methods come from src/lib/site.js.

export const metadata = {
  title: "Returns & Exchanges",
  description: `Return or exchange unworn ${SITE.name} items within ${SITE.returnDays} days of delivery. How it works, what it costs and how refunds are paid.`,
  alternates: { canonical: "/returns" },
};

const sections = [
  {
    id: "rules",
    title: "What you can return",
    content: (
      <>
        <p>
          You can ask for a return or an exchange within <strong>{SITE.returnDays} days of delivery</strong>. The item
          must be:
        </p>
        <ul>
          <li>unworn and unwashed, with no stains, marks or smell of perfume or smoke</li>
          <li>with all its tags still attached</li>
          <li>in its original packaging, if you still have it</li>
        </ul>
        <p>Trying an item on at home to check the size is fine.</p>
        <p>We can&apos;t take back items that were worn, washed, altered or damaged after delivery.</p>
      </>
    ),
  },
  {
    id: "how",
    title: "How to return or exchange",
    content: (
      <ol>
        <li>
          Message us on WhatsApp within {SITE.returnDays} days of delivery. Send your order number, the item, and what you
          would like: another size, another color or a refund.
        </li>
        <li>If the item is damaged or wrong, add a photo.</li>
        <li>We reply with where and how to send it. Please don&apos;t send anything before you hear from us.</li>
        <li>When it arrives we check it, then send the exchange or the refund.</li>
      </ol>
    ),
  },
  {
    id: "exchanges",
    title: "Exchanges",
    content: (
      <p>
        You can exchange for another size or color if it is in stock. If it is sold out, you can choose another item or a
        refund. If the new item costs more, you pay the difference. If it costs less, we refund the difference.
      </p>
    ),
  },
  {
    id: "costs",
    title: "Who pays for delivery",
    content: (
      <ul>
        <li>
          <strong>Our mistake</strong> (damaged, faulty or wrong item): we pay all the delivery costs, and a refund
          includes the delivery fee you paid.
        </li>
        <li>
          <strong>Wrong size or changed your mind</strong>: you pay for sending it back and, for an exchange, for the new
          delivery. The first delivery fee is not refunded.
        </li>
      </ul>
    ),
  },
  {
    id: "refunds",
    title: "How refunds work",
    content: (
      <>
        <p>
          Orders are paid in cash, so we send refunds by <strong>{SITE.refundMethods}</strong>. We will ask for the account
          number to send it to. We never ask for your PIN, password or OTP.
        </p>
        <p>
          The money is sent within <strong>{SITE.refundDays} working days</strong> after we receive and check the item.
        </p>
      </>
    ),
  },
  {
    id: "faulty",
    title: "Damaged or wrong item",
    content: (
      <p>
        If you notice it at the door, don&apos;t accept the parcel and message us. If you notice it later, message us as
        soon as you can with a photo. We will replace the item, or refund you if we can&apos;t.
      </p>
    ),
  },
  {
    id: "cancel",
    title: "Cancel an order",
    content: (
      <p>
        While an order is still pending, you can cancel it yourself in <Link href="/account/orders">My orders</Link>. Once
        it is confirmed, message us. We can cancel it until it is shipped.
      </p>
    ),
  },
];

export default function ReturnsPage() {
  return (
    <LegalPage
      page="returns"
      label="Help"
      title="Returns & Exchanges"
      intro={`Wrong size or not what you expected? You have ${SITE.returnDays} days after delivery to tell us.`}
      sections={sections}
    />
  );
}
