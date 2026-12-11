import CheckoutForm from "@/components/checkout/CheckoutForm";
import { getProfile } from "@/lib/profile";
import { requireUser } from "@/lib/session";

// /checkout: delivery details, order summary and payment (cash on delivery).
// Signed-in users only; signed out goes to /signin?redirect=/checkout.
// The saved addresses are loaded here so the form can be prefilled.
// instant = false: the page depends on who is signed in.

export const instant = false;

export const metadata = {
  title: "Checkout",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const profile = await getProfile(user.id);

  return (
    <div className="container-drave pb-24">
      <header className="py-10 md:py-14">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">
          Almost there
        </p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Checkout</h1>
      </header>
      <CheckoutForm user={{ name: user.name, email: user.email }} profile={profile} />
    </div>
  );
}
