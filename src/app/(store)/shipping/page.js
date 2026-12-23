import Link from "next/link";
import LegalPage from "@/components/layout/LegalPage";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_MIN_SUBTOTAL, SHIPPING_FEE_INSIDE_DHAKA, SHIPPING_FEE_OUTSIDE_DHAKA } from "@/lib/shipping";
import { SITE } from "@/lib/site";

// /shipping: delivery fees, delivery time and cash on delivery.
// Fees come from src/lib/shipping.js, so they always match the checkout.

export const metadata = {
  title: "Shipping & Delivery",
  description: `${SITE.name} delivers all over Bangladesh with cash on delivery. See delivery fees and times inside and outside Dhaka.`,
  alternates: { canonical: "/shipping" },
};

const sections = [
  {
    id: "fees",
    title: "Delivery fees and time",
    content: (
      <>
        <table>
          <thead>
            <tr>
              <th scope="col">Where</th>
              <th scope="col">Fee</th>
              <th scope="col">Usual time</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Dhaka district</td>
              <td>{formatPrice(SHIPPING_FEE_INSIDE_DHAKA)}</td>
              <td>{SITE.deliveryDays.insideDhaka} working days</td>
            </tr>
            <tr>
              <td>All other districts</td>
              <td>{formatPrice(SHIPPING_FEE_OUTSIDE_DHAKA)}</td>
              <td>{SITE.deliveryDays.outsideDhaka} working days</td>
            </tr>
          </tbody>
        </table>
        {FREE_SHIPPING_MIN_SUBTOTAL !== null && (
          <p>
            <strong>Delivery is free</strong> anywhere in Bangladesh when your items come to{" "}
            {formatPrice(FREE_SHIPPING_MIN_SUBTOTAL)} or more.
          </p>
        )}
        <p>The fee is based on the district in your delivery address. You see it at checkout before you place the order.</p>
      </>
    ),
  },
  {
    id: "timing",
    title: "When the time starts",
    content: (
      <>
        <p>
          Delivery time is counted from when we <strong>confirm</strong> your order, not from when you place it. We may
          call you first to check the details, so please keep your phone on. You can also confirm on WhatsApp.
        </p>
        <p>
          Fridays, public holidays, bad weather, strikes and busy times such as Eid can add a few days. If your order is
          running late, message us and we will check where it is.
        </p>
      </>
    ),
  },
  {
    id: "cash-on-delivery",
    title: "Cash on delivery",
    content: (
      <>
        <p>You pay the delivery person in cash when the parcel arrives. The amount is the total shown on your order.</p>
        <ul>
          <li>Please keep the exact amount ready if you can.</li>
          <li>Check that the items, sizes and colors are right before you pay.</li>
          <li>If something is wrong or damaged, don&apos;t accept it. Message us straight away.</li>
        </ul>
      </>
    ),
  },
  {
    id: "tracking",
    title: "Follow your order",
    content: (
      <p>
        Sign in and open <Link href="/account/orders">My orders</Link>. You will see when the order is confirmed, shipped
        and delivered.
      </p>
    ),
  },
  {
    id: "missed",
    title: "Missed delivery or wrong address",
    content: (
      <>
        <p>
          The delivery person calls the phone number on your order. If nobody can be reached, the parcel may come back to
          us and the order may be cancelled.
        </p>
        <p>To change an address or phone number, message us before the order is shipped. After that we may not be able to.</p>
      </>
    ),
  },
];

export default function ShippingPage() {
  return (
    <LegalPage
      page="shipping"
      label="Help"
      title="Shipping & Delivery"
      intro="We deliver to every district in Bangladesh, and you pay in cash when your order arrives."
      sections={sections}
    />
  );
}
