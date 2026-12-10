import CartView from "@/components/cart/CartView";

// /cart: full cart page. The header is static; the cart itself lives in the
// browser, so CartView loads it and fetches live prices and stock from /api/cart.

export const metadata = {
  title: "Cart",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <div className="container-drave pb-24">
      <header className="py-10 md:py-14">
        <p className="mb-3 text-[11px] uppercase tracking-[0.3em] text-neutral-400">Shopping</p>
        <h1 className="font-serif text-4xl font-medium text-ink md:text-5xl">Your Cart</h1>
      </header>
      <CartView />
    </div>
  );
}
