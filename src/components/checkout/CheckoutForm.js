"use client";

import { useRef, useState } from "react";
import CloudImage from "@/components/ui/CloudImage";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, Lock, ShoppingBag } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { useCart, useHasMounted } from "@/context/CartContext";
import { parseAddress, parseNote } from "@/lib/address";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_MIN_SUBTOTAL, shippingFeeFor } from "@/lib/shipping";
import { CartSkeleton } from "@/components/cart/CartView";
import { useCartDetails } from "@/components/cart/useCartDetails";
import AddressFields from "./AddressFields";

// CheckoutForm: delivery details on the left, order summary on the right.
// The summary uses live prices from /api/cart; the fee shown here is only a
// preview, because POST /api/orders works out the real totals on the server.
// One requestId per checkout attempt, plus a disabled button, so a double
// click can't create two orders.

const EMPTY_ADDRESS = { fullName: "", phone: "", district: "", area: "", address: "" };
const NEW = "new";

const sectionTitle = "mb-6 text-[11px] font-medium uppercase tracking-[0.2em] text-ink";

export default function CheckoutForm({ user, profile }) {
  const router = useRouter();
  const hasMounted = useHasMounted();
  const { items, clearCart } = useCart();
  const { lines, subtotal, isLoading, hasProblems } = useCartDetails();

  const saved = profile.addresses;
  const defaultAddress = saved[0];

  const [addressId, setAddressId] = useState(defaultAddress?.id ?? NEW);
  const [values, setValues] = useState(
    defaultAddress ?? { ...EMPTY_ADDRESS, fullName: user.name, phone: profile.phone }
  );
  const [saveAddress, setSaveAddress] = useState(saved.length === 0);
  const [note, setNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [pending, setPending] = useState(false);
  const [placed, setPlaced] = useState(false);

  const submitting = useRef(false);
  const requestId = useRef(null);

  const usingSaved = addressId !== NEW;
  const shippingFee = values.district ? shippingFeeFor(values.district, subtotal) : null;
  const total = subtotal + (shippingFee ?? 0);

  function chooseAddress(id) {
    setAddressId(id);
    setFieldErrors({});
    if (id === NEW) {
      setValues({ ...EMPTY_ADDRESS, fullName: user.name, phone: profile.phone });
      setSaveAddress(true);
    } else {
      setValues(saved.find((a) => a.id === id));
      setSaveAddress(false);
    }
  }

  function onFieldChange(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    // Editing a saved address turns it into a new one
    if (usingSaved) {
      setAddressId(NEW);
      setSaveAddress(true);
    }
  }

  async function placeOrder(event) {
    event.preventDefault();
    if (submitting.current) return;
    setFormError(null);

    const { errors } = parseAddress(values);
    const { error: noteError } = parseNote(note);
    if (noteError) errors.note = noteError;
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setFormError({ text: "Please check the delivery details." });
      return;
    }

    submitting.current = true;
    setPending(true);
    requestId.current ??= crypto.randomUUID();

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          address: values,
          note,
          saveAddress: !usingSaved && saveAddress,
          requestId: requestId.current,
        }),
      });
      const data = await response.json();

      if (response.status === 401) {
        router.push("/signin?redirect=/checkout");
        return;
      }
      if (!response.ok) {
        if (data.fieldErrors) setFieldErrors(data.fieldErrors);
        setFormError({
          text: data.error || "Could not place the order.",
          stock: data.code === "OUT_OF_STOCK" || data.code === "UNAVAILABLE",
        });
        submitting.current = false;
        setPending(false);
        return;
      }

      setPlaced(true);
      clearCart();
      router.replace(`/checkout/success?order=${encodeURIComponent(data.order.orderNumber)}`);
    } catch {
      setFormError({ text: "Network problem. Check your connection and try again." });
      submitting.current = false;
      setPending(false);
    }
  }

  if (placed) {
    return (
      <p className="border-t border-line py-24 text-center text-sm text-neutral-500" aria-live="polite">
        Order placed. Taking you to your confirmation…
      </p>
    );
  }

  if (!hasMounted) return <CartSkeleton />;

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center border-t border-line py-24 text-center">
        <ShoppingBag className="mb-5 h-12 w-12 text-neutral-300" strokeWidth={1} />
        <p className="mb-2 font-serif text-3xl text-ink">Your cart is empty</p>
        <p className="mb-8 text-sm text-neutral-500">Add something before checking out.</p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-3 bg-ink px-8 py-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3"
        >
          Shop now
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </Link>
      </div>
    );
  }

  const canPlace = !pending && !isLoading && !hasProblems;

  return (
    <form onSubmit={placeOrder} noValidate className="grid gap-12 lg:grid-cols-[1fr_400px] lg:gap-16">
      <div className="space-y-12">
        {formError && (
          <div role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError.text}{" "}
            {formError.stock && (
              <Link href="/cart" className="font-medium underline underline-offset-2">
                Update your cart
              </Link>
            )}
          </div>
        )}

        {/* Contact */}
        <section>
          <h2 className={sectionTitle}>Contact</h2>
          <p className="text-sm text-neutral-600">
            {user.name} · {user.email}
          </p>
        </section>

        {/* Delivery address */}
        <section>
          <h2 className={sectionTitle}>Delivery address</h2>

          {saved.length > 0 && (
            <fieldset className="mb-8 grid gap-3 sm:grid-cols-2">
              <legend className="sr-only">Saved addresses</legend>
              {saved.map((a) => (
                <label
                  key={a.id}
                  className={`cursor-pointer border p-4 text-sm transition-colors ${
                    addressId === a.id ? "border-ink bg-white" : "border-line hover:border-neutral-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="savedAddress"
                    value={a.id}
                    checked={addressId === a.id}
                    onChange={() => chooseAddress(a.id)}
                    className="sr-only"
                  />
                  <span className="mb-1 block font-medium text-ink">
                    {a.fullName}
                    {a.isDefault && (
                      <span className="ml-2 text-[10px] uppercase tracking-[0.2em] text-neutral-400">
                        Default
                      </span>
                    )}
                  </span>
                  <span className="block text-neutral-500">
                    {a.address}, {a.area}, {a.district}
                  </span>
                  <span className="block text-neutral-500">{a.phone}</span>
                </label>
              ))}
              <label
                className={`flex cursor-pointer items-center justify-center border border-dashed p-4 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                  addressId === NEW ? "border-ink text-ink" : "border-neutral-300 text-neutral-500 hover:text-ink"
                }`}
              >
                <input
                  type="radio"
                  name="savedAddress"
                  value={NEW}
                  checked={addressId === NEW}
                  onChange={() => chooseAddress(NEW)}
                  className="sr-only"
                />
                + New address
              </label>
            </fieldset>
          )}

          <AddressFields
            idPrefix="checkout"
            values={values}
            errors={fieldErrors}
            onChange={onFieldChange}
            disabled={pending}
          />

          {!usingSaved && (
            <label className="mt-5 flex items-center gap-3 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={saveAddress}
                onChange={(event) => setSaveAddress(event.target.checked)}
                className="h-4 w-4 accent-ink"
              />
              Save this address for next time
            </label>
          )}

          <div className="mt-6">
            <label
              htmlFor="checkout-note"
              className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-ink"
            >
              Note <span className="font-normal normal-case tracking-normal text-neutral-400">(optional)</span>
            </label>
            <textarea
              id="checkout-note"
              value={note}
              onChange={(event) => {
                setNote(event.target.value);
                setFieldErrors((prev) => ({ ...prev, note: undefined }));
              }}
              rows={2}
              maxLength={300}
              disabled={pending}
              placeholder="e.g. Call before delivery"
              className={`w-full border bg-white px-4 py-3 text-sm text-ink outline-none transition-colors placeholder:text-neutral-400 ${
                fieldErrors.note ? "border-red-500" : "border-neutral-300 focus:border-ink"
              }`}
            />
            {fieldErrors.note && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.note}</p>}
          </div>
        </section>

        {/* Payment */}
        <section>
          <h2 className={sectionTitle}>Payment</h2>
          <div className="space-y-3">
            <label className="flex cursor-pointer items-center gap-4 border border-ink bg-white p-4">
              <input type="radio" name="payment" value="cod" defaultChecked className="h-4 w-4 accent-ink" />
              <Banknote className="h-5 w-5 text-ink" strokeWidth={1.5} />
              <span className="text-sm">
                <span className="block font-medium text-ink">Cash on delivery</span>
                <span className="block text-neutral-500">Pay in cash when your order arrives.</span>
              </span>
            </label>
            {WHATSAPP_NUMBER && (
              <p className="text-xs text-neutral-500">
                After placing the order you can also confirm it with us on WhatsApp.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Summary */}
      <aside className="h-fit bg-paper p-6 md:p-8 lg:sticky lg:top-[124px]">
        <h2 className={sectionTitle}>Order summary</h2>

        <ul className="mb-6 space-y-4 border-b border-line pb-6">
          {lines.map((line) => (
            <li key={line.key} className="flex gap-4">
              <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-neutral-100">
                {line.loaded && line.image && (
                  <CloudImage variant="thumb" src={line.image} alt="" fill sizes="64px" className="object-cover" />
                )}
                <span className="absolute -right-0 -top-0 flex h-5 min-w-5 items-center justify-center bg-ink px-1 text-[10px] text-white">
                  {line.quantity}
                </span>
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="truncate font-medium text-ink">{line.loaded ? line.name : "…"}</p>
                <p className="text-xs text-neutral-500">
                  {line.color} / {line.size}
                </p>
                {line.loaded && !line.available && (
                  <p className="text-xs text-red-600">No longer available</p>
                )}
                {line.loaded && line.exceedsStock && (
                  <p className="text-xs text-red-600">Only {line.stock} left</p>
                )}
              </div>
              <p className="text-sm text-ink">{line.loaded && line.available ? formatPrice(line.lineTotal) : ""}</p>
            </li>
          ))}
        </ul>

        <dl className={`space-y-3 text-sm transition-opacity ${isLoading ? "opacity-50" : ""}`}>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Subtotal</dt>
            <dd className="text-ink">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-neutral-500">Delivery</dt>
            <dd className="text-ink">
              {shippingFee === null ? (
                <span className="text-neutral-400">Choose a district</span>
              ) : shippingFee === 0 ? (
                "Free"
              ) : (
                formatPrice(shippingFee)
              )}
            </dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-line pt-4">
            <dt className="text-[11px] font-medium uppercase tracking-[0.2em] text-ink">Total</dt>
            <dd className="text-xl font-medium text-ink">{formatPrice(total)}</dd>
          </div>
        </dl>

        {FREE_SHIPPING_MIN_SUBTOTAL !== null && subtotal < FREE_SHIPPING_MIN_SUBTOTAL && (
          <p className="mt-3 text-xs text-neutral-500">
            Add {formatPrice(FREE_SHIPPING_MIN_SUBTOTAL - subtotal)} more for free delivery.
          </p>
        )}

        {hasProblems && !isLoading && (
          <p className="mt-5 text-xs text-red-600">
            Some items need attention.{" "}
            <Link href="/cart" className="underline underline-offset-2">
              Fix them in your cart
            </Link>
            .
          </p>
        )}

        <button
          type="submit"
          disabled={!canPlace}
          className="mt-6 flex h-[52px] w-full items-center justify-center gap-3 bg-ink text-[11px] font-medium uppercase tracking-[0.2em] text-white transition-colors hover:bg-ink-3 disabled:cursor-not-allowed disabled:bg-neutral-400"
        >
          {pending ? "Placing order…" : `Place order · ${formatPrice(total)}`}
        </button>

        {/* New tab, so the details already typed in aren't lost */}
        <p className="mt-4 text-center text-xs leading-relaxed text-neutral-500">
          By placing an order you agree to the{" "}
          <Link href="/terms" target="_blank" className="text-ink underline underline-offset-2 hover:opacity-60">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/returns" target="_blank" className="text-ink underline underline-offset-2 hover:opacity-60">
            Returns policy
          </Link>
          .
        </p>

        <p className="mt-4 flex items-center justify-center gap-2 text-xs text-neutral-400">
          <Lock className="h-3 w-3" strokeWidth={1.5} />
          Prices and stock are checked again when you place the order.
        </p>
      </aside>
    </form>
  );
}
