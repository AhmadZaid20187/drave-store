import Link from "next/link";
import LegalPage from "@/components/layout/LegalPage";
import { SITE } from "@/lib/site";

// /privacy: what personal data the site stores and why. It describes what the
// code really does, so update it when that changes (for example when analytics,
// a newsletter, online payment or a courier integration is added).

export const metadata = {
  title: "Privacy Policy",
  description: `What personal data ${SITE.name} stores when you order, why we need it, who sees it and how to delete it.`,
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    id: "what",
    title: "What we store and why",
    content: (
      <>
        <table>
          <thead>
            <tr>
              <th scope="col">Data</th>
              <th scope="col">Why</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Name, email and password</td>
              <td>Your account, sign-in and emails about your orders. The password is stored scrambled (hashed), so we can&apos;t read it.</td>
            </tr>
            <tr>
              <td>Phone number and saved addresses</td>
              <td>To fill in the checkout for you and to reach you about a delivery.</td>
            </tr>
            <tr>
              <td>Orders: items, prices, delivery name, phone, address and your note</td>
              <td>To deliver your order, handle returns and keep our sales records.</td>
            </tr>
            <tr>
              <td>Order history: who placed, confirmed or cancelled an order, and when</td>
              <td>To answer questions and solve problems with an order.</td>
            </tr>
            <tr>
              <td>IP address and browser type when you use your account</td>
              <td>To keep accounts safe and to stop someone trying many passwords.</td>
            </tr>
          </tbody>
        </table>
        <p>
          We don&apos;t store card or bank details for payment, because you pay in cash. If we owe you a refund, we ask for
          an account number to send it to and use it only for that.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies and your browser",
    content: (
      <ul>
        <li>
          <strong>Sign-in cookies</strong> keep you signed in. The site needs them for accounts and checkout.
        </li>
        <li>
          <strong>Your cart</strong> is saved in your own browser until you order or empty it.
        </li>
        <li>We don&apos;t use advertising or tracking cookies.</li>
      </ul>
    ),
  },
  {
    id: "sharing",
    title: "Who else sees it",
    content: (
      <>
        <p>We don&apos;t sell your data. We share only what is needed with:</p>
        <ul>
          <li>
            <strong>Delivery companies</strong>: your name, phone, address and the amount to collect
          </li>
          <li>
            <strong>Technical services</strong> that run the website, the database and our emails. Their servers may be
            outside Bangladesh
          </li>
          <li>
            <strong>An error tracking service</strong> (Sentry), which tells us when a page breaks. We keep emails,
            phone numbers, addresses and passwords out of these reports
          </li>
          <li>
            <strong>WhatsApp</strong>, only if you message us there. WhatsApp&apos;s own privacy policy also applies
          </li>
          <li>
            <strong>Authorities</strong>, if the law requires it
          </li>
        </ul>
        <p>In our team, only the staff who manage orders can see customer details.</p>
      </>
    ),
  },
  {
    id: "keeping",
    title: "How long we keep it",
    content: (
      <>
        <p>We keep your account details and saved addresses until you delete them or your account.</p>
        <p>
          We keep orders after that, including the name, email, phone and address on them, for returns and our sales
          records. They are no longer linked to an account.
        </p>
      </>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    content: (
      <>
        <ul>
          <li>
            See and change your name, phone and addresses in <Link href="/account">your account</Link>.
          </li>
          <li>
            Delete your account in <Link href="/account/profile">Profile</Link>, once no order is in progress.
          </li>
          <li>Message us to ask what we hold about you, or to correct or remove something.</li>
        </ul>
        <p>If this policy changes, we update this page and the date at the top.</p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      page="privacy"
      label="Legal"
      title="Privacy Policy"
      intro="What we store about you, why we need it, and how to change or delete it."
      sections={sections}
    />
  );
}
