"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { MAX_LINE_QUANTITY, lineKey } from "@/lib/cart";
import { WHATSAPP_NUMBER, buildWhatsAppLink, productOrderMessage } from "@/lib/whatsapp";

// ProductOptions: color, size and quantity for the product page.
// Stock is per size + color (the product's variants):
// - sizes with no stock in the chosen color are crossed out and disabled
// - "Only X left" at 5 or fewer, "Sold out" at 0
// - quantity can't go above the stock of the chosen size + color
// "Add to cart" adds the choice to the cart and opens the drawer. It never adds
// more than is in stock, counting what is already in the cart.
// "Order on WhatsApp" (when a shop number is set) opens a chat with the
// product, size, color, quantity, price and link filled in. It stays disabled
// until a size and color in stock are picked.

const LOW_STOCK = 5;

export default function ProductOptions({ product }) {
  const shouldReduce = useReducedMotion();
  const { items, addItem, openCart } = useCart();

  const stockOf = (size, color) =>
    product.variants.find((v) => v.size === size && v.color === color)?.stock ?? 0;
  const colorHasStock = (color) => product.sizes.some((size) => stockOf(size, color) > 0);

  // Start on the first color that has anything in stock
  const [color, setColor] = useState(
    () => product.colors.find((c) => colorHasStock(c.name))?.name ?? product.colors[0].name
  );
  const [size, setSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [cartNote, setCartNote] = useState("");

  const stock = size ? stockOf(size, color) : 0;
  const inCart = size
    ? items.find((item) => lineKey(item) === lineKey({ productId: product.id, size, color }))
        ?.quantity ?? 0
    : 0;
  const canAdd = Math.max(0, Math.min(stock, MAX_LINE_QUANTITY) - inCart);
  const soldOutEverywhere = !product.colors.some((c) => colorHasStock(c.name));

  // Built only after a size is picked (a click), so window is always there and
  // the server and first browser render match
  const whatsAppHref =
    size && color && stock > 0
      ? buildWhatsAppLink(
          productOrderMessage({
            name: product.name,
            size,
            color,
            quantity,
            price: product.price,
            url: `${window.location.origin}/products/${product.slug}`,
          })
        )
      : null;

  function chooseColor(name) {
    setColor(name);
    setCartNote("");
    // Keep the size only if it's still in stock in the new color
    const left = size ? stockOf(size, name) : 0;
    if (size && left === 0) setSize(null);
    setQuantity((q) => Math.max(1, Math.min(q, left || 1)));
  }

  function chooseSize(next) {
    setSize(next);
    setSizeError(false);
    setCartNote("");
    setQuantity((q) => Math.max(1, Math.min(q, stockOf(next, color))));
  }

  function addToCart() {
    if (!size) {
      setSizeError(true);
      return;
    }
    if (canAdd === 0) {
      setCartNote(`All ${Math.min(stock, MAX_LINE_QUANTITY)} available are already in your cart.`);
      return;
    }

    const adding = Math.min(quantity, canAdd);
    addItem({ productId: product.id, size, color, quantity: adding });
    setCartNote(
      adding < quantity ? `Only ${adding} more could be added (stock limit).` : ""
    );
    setQuantity(1);
    openCart();
  }

  return (
    <div className="space-y-7">
      {/* Color */}
      <fieldset>
        <legend className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ink">
          Color: <span className="font-normal text-neutral-500">{color}</span>
        </legend>
        <div className="flex flex-wrap items-center gap-3">
          {product.colors.map((c) => {
            const selected = c.name === color;
            const available = colorHasStock(c.name);
            return (
              <motion.button
                key={c.name}
                type="button"
                onClick={() => chooseColor(c.name)}
                whileTap={shouldReduce ? undefined : { scale: 0.92 }}
                aria-pressed={selected}
                aria-label={`${c.name}${available ? "" : ", sold out"}`}
                title={c.name}
                className={`relative h-8 w-8 rounded-full border-2 transition-colors duration-200 ${
                  selected ? "border-ink" : "border-line hover:border-neutral-400"
                }`}
                style={{ backgroundColor: c.hex }}
              >
                {/* White inner ring so dark colors still show the selection */}
                {selected && (
                  <span className="absolute inset-0.5 rounded-full border border-white" />
                )}
                {!available && (
                  <span className="absolute left-1/2 top-1/2 h-px w-9 -translate-x-1/2 -translate-y-1/2 -rotate-45 bg-neutral-500" />
                )}
              </motion.button>
            );
          })}
        </div>
      </fieldset>

      {/* Size */}
      <fieldset>
        <legend
          className={`mb-3 text-[11px] font-medium uppercase tracking-[0.2em] ${
            sizeError ? "text-red-600" : "text-ink"
          }`}
        >
          {sizeError ? "Please select a size" : "Size"}
          {size && !sizeError && <span className="font-normal text-neutral-500">: {size}</span>}
        </legend>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((s) => {
            const left = stockOf(s, color);
            const selected = s === size;
            const soldOut = left === 0;
            return (
              <button
                key={s}
                type="button"
                onClick={() => chooseSize(s)}
                disabled={soldOut}
                aria-pressed={selected}
                aria-label={`Size ${s}${soldOut ? ", sold out" : ""}`}
                className={`relative h-11 min-w-12 border px-3 text-xs font-medium tracking-wider transition-colors duration-200 ${
                  selected
                    ? "border-ink bg-ink text-white"
                    : soldOut
                      ? "cursor-not-allowed border-line text-neutral-300 line-through"
                      : sizeError
                        ? "border-red-400 text-ink hover:border-ink"
                        : "border-line text-ink hover:border-ink"
                }`}
              >
                {s}
              </button>
            );
          })}
        </div>

        {/* Stock message for the chosen size + color */}
        <p className="mt-3 min-h-5 text-xs" aria-live="polite">
          {!colorHasStock(color) ? (
            <span className="text-neutral-500">Sold out in {color}</span>
          ) : size && stock <= LOW_STOCK ? (
            <span className="text-red-600">Only {stock} left</span>
          ) : null}
        </p>
      </fieldset>

      {/* Quantity */}
      <div>
        <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-ink">Quantity</p>
        <div className="flex h-11 w-fit items-center border border-line">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-11 w-11 items-center justify-center text-neutral-500 transition-colors hover:text-ink disabled:opacity-30"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
          <span className="w-12 select-none text-center text-sm font-medium" aria-live="polite">
            <span className="sr-only">Quantity </span>
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
            disabled={!size || quantity >= stock}
            aria-label="Increase quantity"
            className="flex h-11 w-11 items-center justify-center text-neutral-500 transition-colors hover:text-ink disabled:opacity-30"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
        {!size && (
          <p className="mt-2 text-xs text-neutral-400">Choose a size to change the quantity.</p>
        )}
      </div>

      {/* Add to cart, then Order on WhatsApp */}
      <div className="space-y-3">
        <motion.button
          type="button"
          onClick={addToCart}
          disabled={soldOutEverywhere || !colorHasStock(color)}
          whileTap={shouldReduce ? undefined : { scale: 0.98 }}
          className="flex h-[52px] w-full items-center justify-center bg-ink text-xs font-medium uppercase tracking-[0.2em] text-white transition-colors duration-300 hover:bg-ink-3 disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          {soldOutEverywhere || !colorHasStock(color) ? "Sold out" : "Add to cart"}
        </motion.button>

        {(cartNote || inCart > 0) && (
          <p className="text-xs text-neutral-500" aria-live="polite">
            {cartNote || `${inCart} of this size and color already in your cart.`}
          </p>
        )}

        {WHATSAPP_NUMBER && (
          <WhatsAppButton
            href={whatsAppHref}
            disabledLabel={
              soldOutEverywhere || !colorHasStock(color) ? "Order on WhatsApp" : "Pick a size to order on WhatsApp"
            }
          >
            Order on WhatsApp
          </WhatsAppButton>
        )}
      </div>
    </div>
  );
}
