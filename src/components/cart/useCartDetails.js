"use client";

import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { lineKey } from "@/lib/cart";

// useCartDetails: asks /api/cart for the current name, image, price and stock of
// every cart line, and refreshes whenever the cart changes (short debounce so
// quick +/- clicks send one request). Used by the cart drawer and the cart page.
// enabled = false skips fetching (e.g. while the drawer is closed).
//
// The last answer is kept while a new one loads, so lines don't flicker.
// Prices always come from the server; only the quantity is local.

const DEBOUNCE_MS = 250;

export function useCartDetails(enabled = true) {
  const { items } = useCart();
  const [result, setResult] = useState({ key: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  const requestKey = JSON.stringify(items);

  useEffect(() => {
    if (!enabled || items.length === 0) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
          signal: controller.signal,
        });
        const json = await response.json();
        if (!response.ok) throw new Error(json.error || "Could not load the cart");
        setResult({ key: requestKey, data: json, error: null });
      } catch (error) {
        if (error.name === "AbortError") return;
        setResult((prev) => ({ ...prev, key: requestKey, error: error.message }));
      }
    }, DEBOUNCE_MS);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
    // requestKey stands for items, so the effect only reruns on real changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, requestKey, attempt]);

  // Server details by line, joined to the local lines (local order and quantity)
  const details = new Map((result.data?.items ?? []).map((line) => [lineKey(line), line]));

  const lines = items.map((item) => {
    const key = lineKey(item);
    const detail = details.get(key);
    if (!detail) return { ...item, key, loaded: false };

    const exceedsStock = detail.available && item.quantity > detail.stock;
    return {
      ...detail,
      ...item, // local quantity wins; it may be newer than the last answer
      key,
      loaded: true,
      exceedsStock,
      lineTotal: detail.available ? detail.price * item.quantity : 0,
    };
  });

  const isSynced = result.key === requestKey && !result.error;
  const subtotal = isSynced
    ? result.data.subtotal
    : lines.reduce((sum, line) => sum + (line.lineTotal ?? 0), 0);

  return {
    lines,
    subtotal,
    isLoading: items.length > 0 && result.key !== requestKey,
    error: result.key === requestKey ? result.error : null,
    // Checkout needs every line loaded, available and within stock
    hasProblems: lines.some((line) => !line.loaded || !line.available || line.exceedsStock),
    retry: () => setAttempt((n) => n + 1),
  };
}
