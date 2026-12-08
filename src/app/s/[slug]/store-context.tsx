"use client";

import { createContext, use, useCallback, useEffect, useMemo, useState } from "react";

// Shared state for one store page: the buyer's cart (kept in this browser,
// per store, so it survives closing the tab), whether the cart is open, and
// the search text typed in the header.

export type CartItem = {
  /** productId, or productId:variantId for an option. */
  key: string;
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  priceKobo: number;
  photo: string | null;
  /** Stock when it was added; caps the quantity. */
  max: number;
  qty: number;
};

type StoreCtx = {
  slug: string;
  items: CartItem[];
  count: number;
  totalKobo: number;
  add: (item: Omit<CartItem, "key" | "qty">, qty: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  query: string;
  setQuery: (q: string) => void;
};

const Ctx = createContext<StoreCtx | null>(null);

export function useStore() {
  const ctx = use(Ctx);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}

const keyFor = (productId: string, variantId: string | null) =>
  variantId ? `${productId}:${variantId}` : productId;

function read(storageKey: string): CartItem[] {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (i): i is CartItem =>
        i && typeof i.key === "string" && typeof i.productId === "string" &&
        typeof i.priceKobo === "number" && typeof i.qty === "number" && i.qty > 0,
    );
  } catch {
    return [];
  }
}

export function StoreProvider({ slug, children }: { slug: string; children: React.ReactNode }) {
  const storageKey = `orderly-cart:${slug}`;
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Load after mount: the server has no cart, so the first render is empty.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser storage
    setItems(read(storageKey));
    setLoaded(true);
    // Another tab changed the cart.
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) setItems(read(storageKey));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);

  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(items));
  }, [items, loaded, storageKey]);

  const add = useCallback<StoreCtx["add"]>((item, qty) => {
    const key = keyFor(item.productId, item.variantId);
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      if (found) {
        return prev.map((i) =>
          i.key === key ? { ...i, ...item, qty: Math.min(i.qty + qty, item.max) } : i,
        );
      }
      return [...prev, { ...item, key, qty: Math.min(qty, item.max) }];
    });
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) =>
      prev.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.max)) } : i)),
    );
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<StoreCtx>(
    () => ({
      slug,
      items,
      count: items.reduce((n, i) => n + i.qty, 0),
      totalKobo: items.reduce((n, i) => n + i.qty * i.priceKobo, 0),
      add,
      setQty,
      remove,
      clear,
      cartOpen,
      setCartOpen,
      query,
      setQuery,
    }),
    [slug, items, add, setQty, remove, clear, cartOpen, query],
  );

  return <Ctx value={value}>{children}</Ctx>;
}
