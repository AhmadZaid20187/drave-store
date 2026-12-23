import Link from "next/link";
import LegalPage from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

// /terms: the rules for using the shop and placing an order.

export const metadata = {
  title: "Terms",
  description: `The terms for shopping at ${SITE.name}: orders, prices, cash on delivery, delivery, returns and accounts.`,
  alternates: { canonical: "/terms" },
};

const sections = [
  {
    id: "about",
    title: "About these terms",
    content: (
      <>
        <p>
          These terms apply when you use this website or order from {SITE.name}. By placing an order you agree to them and
          to our <Link href="/returns">returns policy</Link>.
        </p>
        <p>If you are under 18, please order with the permission of a parent or guardian.</p>
      </>
    ),
  },
  {
    id: "orders",
    title: "Orders",
    content: (
      <>
        <p>
          When you place an order, you ask to buy the items. The sale is agreed when we <strong>confirm</strong> the order.
          We may call or message you first.
        </p>
        <p>
          We may refuse or cancel an order if an item is out of stock, the price was clearly wrong, we can&apos;t reach you,
          or the order looks fake. If you already paid for it, you get all your money back.
        </p>
        <p>
          You can cancel a pending order yourself in <Link href="/account/orders">My orders</Link>. After that, message us
          before it is shipped.
        </p>
      </>
    ),
  },
  {
    id: "prices",
    title: "Prices and payment",
    content: (
      <>
        <p>
          Prices are in Bangladeshi taka (BDT). The delivery fee is added at checkout, where you see the full total before
          you order. A later price change doesn&apos;t affect an order you already placed.
        </p>
        <p>You pay in cash when the order is delivered.</p>
      </>
    ),
  },
  {
    id: "products",
    title: "Products",
    content: (
      <p>
        We try to show colors and details correctly, but colors can look a little different on your screen, and
        measurements can vary slightly. If an item is not as described, you can return it.
      </p>
    ),
  },
  {
    id: "delivery",
    title: "Delivery and returns",
    content: (
      <>
        <p>
          Fees and delivery times are on the <Link href="/shipping">shipping page</Link>. The times are what we usually
          manage, not a guarantee. Please give a correct address and a phone number that works.
        </p>
        <p>
          You can return or exchange unworn items with tags on within {SITE.returnDays} days of delivery, as explained in
          the <Link href="/returns">returns policy</Link>.
        </p>
      </>
    ),
  },
  {
    id: "account",
    title: "Your account",
    content: (
      <p>
        Give correct details and keep your password private. Tell us if you think someone else uses your account. We may
        block accounts used for fake orders, abuse or attempts to harm the website.
      </p>
    ),
  },
  {
    id: "content",
    title: "Our name and content",
    content: (
      <p>
        The {SITE.name} name, logo, designs, photos and text belong to us or are used with permission. Please don&apos;t copy
        or use them to sell anything without asking us first.
      </p>
    ),
  },
  {
    id: "law",
    title: "Law and problems",
    content: (
      <>
        <p>
          If something goes wrong, message us first and we will try to fix it. The laws of Bangladesh apply. Nothing here
          takes away your rights under those laws, including the Consumer Rights Protection Act, 2009.
        </p>
        <p>
          We may update these terms. The version on this page on the day you order is the one that applies to that order.
        </p>
      </>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      page="terms"
      label="Legal"
      title="Terms"
      intro={`The rules for shopping at ${SITE.name}, in plain language.`}
      sections={sections}
    />
  );
}
