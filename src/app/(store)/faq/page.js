import Link from "next/link";
import LegalPage from "@/components/layout/LegalPage";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_MIN_SUBTOTAL, SHIPPING_FEE_INSIDE_DHAKA, SHIPPING_FEE_OUTSIDE_DHAKA } from "@/lib/shipping";
import { SITE } from "@/lib/site";

// /faq: short answers, with links to the full pages. The answers are always
// visible (no accordion), so the browser's search and Google can read them.

export const metadata = {
  title: "FAQ",
  description: `Answers about ordering from ${SITE.name}: cash on delivery, delivery fees and times, sizes, returns, refunds and your account.`,
  alternates: { canonical: "/faq" },
};

const sections = [
  {
    id: "orders",
    title: "Orders and payment",
    content: (
      <>
        <h3>How do I order?</h3>
        <p>
          Choose a size and color, add the item to your cart and check out. You need a free account, so you can follow your
          order. You can also order on WhatsApp from any product page.
        </p>
        <h3>How do I pay?</h3>
        <p>Cash on delivery. You pay when the parcel arrives. We don&apos;t take online payment on the website yet.</p>
        <h3>Will you call me?</h3>
        <p>We may call or message to confirm your order before we ship it. You can also confirm it on WhatsApp yourself.</p>
        <h3>Can I cancel my order?</h3>
        <p>
          Yes. While it is pending, cancel it in <Link href="/account/orders">My orders</Link>. After we confirm it, message
          us before it is shipped.
        </p>
      </>
    ),
  },
  {
    id: "delivery",
    title: "Delivery",
    content: (
      <>
        <h3>How much is delivery?</h3>
        <p>
          {formatPrice(SHIPPING_FEE_INSIDE_DHAKA)} in Dhaka district and {formatPrice(SHIPPING_FEE_OUTSIDE_DHAKA)} in all
          other districts.
          {FREE_SHIPPING_MIN_SUBTOTAL !== null &&
            ` It is free when your items come to ${formatPrice(FREE_SHIPPING_MIN_SUBTOTAL)} or more.`}
        </p>
        <h3>How long does it take?</h3>
        <p>
          Usually {SITE.deliveryDays.insideDhaka} working days in Dhaka and {SITE.deliveryDays.outsideDhaka} working days
          elsewhere, after we confirm the order. More on the <Link href="/shipping">shipping page</Link>.
        </p>
        <h3>Do you deliver outside Bangladesh?</h3>
        <p>Not yet. We deliver to all districts inside Bangladesh.</p>
      </>
    ),
  },
  {
    id: "returns",
    title: "Sizes, returns and refunds",
    content: (
      <>
        <h3>Which size should I choose?</h3>
        <p>
          If you are between two sizes or not sure, message us on WhatsApp with your height, weight and usual size. We will
          help you choose.
        </p>
        <h3>What if it doesn&apos;t fit?</h3>
        <p>
          Tell us within {SITE.returnDays} days of delivery. If the item is unworn and the tags are on, you can exchange or
          return it. See <Link href="/returns">returns and exchanges</Link>.
        </p>
        <h3>How do I get my money back?</h3>
        <p>
          By {SITE.refundMethods}, within {SITE.refundDays} working days after we receive and check the item.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    content: (
      <>
        <h3>I forgot my password</h3>
        <p>
          Ask for a reset link on the <Link href="/forgot-password">forgot password page</Link>. Check your spam folder if
          it doesn&apos;t arrive.
        </p>
        <h3>How do I delete my account?</h3>
        <p>
          Open <Link href="/account/profile">Profile</Link> and choose &quot;Delete my account&quot;. You can&apos;t do it
          while an order is still on its way. The <Link href="/privacy">privacy policy</Link> says what we keep.
        </p>
      </>
    ),
  },
];

export default function FaqPage() {
  return (
    <LegalPage
      page="faq"
      label="Help"
      title="Questions & Answers"
      intro="Short answers about ordering, delivery, returns and your account."
      sections={sections}
    />
  );
}
