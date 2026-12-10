"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { MAX_CART_LINES, MAX_LINE_QUANTITY, cleanCartItems, lineKey } from "@/lib/cart";

// CartContext: the cart lines and the drawer's open state.
// Lines are only { productId, size, color, quantity }; prices come from /api/cart.
// Saved in localStorage and read through useSyncExternalStore: the server and the
// first client render both see an empty cart (no hydration error), then the saved
// cart loads straight after. Other tabs stay in sync through the "storage" event.

const STORAGE_KEY = "drave-cart";
const EMPTY = [];

// --- localStorage store (module level, one per browser tab) ---

let cachedRaw = null;
let cachedItems = EMPTY;
const listeners = new Set();

function readItems() {
  let raw;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return cachedItems; // storage blocked (private mode etc.): keep the in-memory cart
  }
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedItems = raw ? cleanCartItems(JSON.parse(raw)) : EMPTY;
    } catch {
      cachedItems = EMPTY; // broken JSON: start fresh
    }
  }
  return cachedItems;
}

function writeItems(items) {
  const raw = JSON.stringify(items);
  cachedRaw = raw;
  cachedItems = items;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Storage full or blocked: the cart still works until the tab closes
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const getServerItems = () => EMPTY;

// True after hydration, false on the server and the first client render
const noopSubscribe = () => () => {};
export function useHasMounted() {
  return useSyncExternalStore(noopSubscribe, () => true, () => false);
}

// --- Context ---

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const items = useSyncExternalStore(subscribe, readItems, getServerItems);
  const [isOpen, setIsOpen] = useState(false);

  const addItem = useCallback(({ productId, size, color, quantity = 1 }) => {
    const current = readItems();
    const key = lineKey({ productId, size, color });
    const existing = current.find((item) => lineKey(item) === key);

    if (existing) {
      writeItems(
        current.map((item) =>
          item === existing
            ? { ...item, quantity: Math.min(MAX_LINE_QUANTITY, item.quantity + quantity) }
            : item
        )
      );
    } else if (current.length < MAX_CART_LINES) {
      writeItems([
        ...current,
        { productId, size, color, quantity: Math.min(MAX_LINE_QUANTITY, quantity) },
      ]);
    }
  }, []);

  // Quantity below 1 removes the line
  const updateQuantity = useCallback((key, quantity) => {
    const current = readItems();
    if (quantity < 1) {
      writeItems(current.filter((item) => lineKey(item) !== key));
      return;
    }
    writeItems(
      current.map((item) =>
        lineKey(item) === key
          ? { ...item, quantity: Math.min(MAX_LINE_QUANTITY, Math.floor(quantity)) }
          : item
      )
    );
  }, []);

  const removeItem = useCallback((key) => {
    writeItems(readItems().filter((item) => lineKey(item) !== key));
  }, []);

  const clearCart = useCallback(() => writeItems(EMPTY), []);
  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
    () => ({
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      isOpen,
      openCart,
      closeCart,
    }),
    [items, addItem, updateQuantity, removeItem, clearCart, isOpen, openCart, closeCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
