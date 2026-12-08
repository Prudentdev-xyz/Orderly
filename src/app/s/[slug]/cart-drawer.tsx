"use client";

import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ImageIcon, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { formatNaira } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { useStore } from "./store-context";

const noop = () => () => {};
const subscribeWide = (cb: () => void) => {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

// The buyer's cart. Phones: a sheet from the bottom. Tablet and up: a panel
// from the right. Checkout with payment comes with orders (Phase 4); until
// then the order goes to the seller on WhatsApp.
export function CartDrawer({
  storeName,
  storeUrl,
  whatsapp,
  vars,
}: {
  storeName: string;
  storeUrl: string;
  whatsapp: string | null;
  /** Theme variables, since the panel renders outside the store wrapper. */
  vars: React.CSSProperties;
}) {
  const { items, count, totalKobo, setQty, remove, cartOpen, setCartOpen } = useStore();
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const wide = useSyncExternalStore(subscribeWide, () => window.matchMedia("(min-width: 768px)").matches, () => false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [cartOpen, setCartOpen]);

  if (!mounted) return null;

  const message = [
    `Hi ${storeName}, I'd like to order:`,
    "",
    ...items.map(
      (i) => `${i.qty} × ${i.name}${i.variantLabel ? ` (${i.variantLabel})` : ""}: ${formatNaira(i.qty * i.priceKobo)}`,
    ),
    "",
    `Total: ${formatNaira(totalKobo)}`,
    `From your store: ${storeUrl}`,
  ].join("\n");
  const orderLink = whatsappLink(whatsapp, message);

  const from = reduce ? { opacity: 0 } : wide ? { x: "100%" } : { y: "100%" };
  const to = reduce ? { opacity: 1 } : wide ? { x: 0 } : { y: 0 };

  return createPortal(
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end" style={vars}>
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setCartOpen(false)}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="relative flex max-h-[88dvh] w-full flex-col rounded-t-3xl bg-(--s-bg) text-(--s-text) shadow-2xl md:max-h-none md:w-[420px] md:rounded-none md:rounded-l-3xl"
            initial={from}
            animate={to}
            exit={from}
            transition={{ type: "spring", duration: 0.4, bounce: 0 }}
          >
            <div className="flex items-center gap-3 border-b border-(--s-text)/10 px-5 py-4">
              <h2 id="cart-title" className="flex-1 text-xl font-semibold tracking-[-0.01em]">
                Your cart{count > 0 && <span className="tabular text-(--s-muted)"> · {count}</span>}
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close cart"
                className="grid size-10 place-items-center rounded-full transition-colors hover:bg-(--s-text)/6"
                autoFocus
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-14 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-(--s-card)">
                  <ShoppingBag className="size-6 text-(--s-muted)" aria-hidden />
                </span>
                <p className="text-lg font-semibold">Your cart is empty</p>
                <p className="max-w-[260px] text-[15px] text-(--s-muted)">Tap a product, then add it to your cart.</p>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-(--s-text)/10 overflow-y-auto overscroll-contain px-5">
                  {items.map((i) => (
                    <li key={i.key} className="flex gap-3 py-4">
                      <span className="grid size-18 shrink-0 place-items-center overflow-hidden rounded-xl bg-(--s-card)">
                        {i.photo ? (
                          // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
                          <img src={i.photo} alt="" className="size-full object-cover" />
                        ) : (
                          <ImageIcon className="size-5 opacity-40" aria-hidden />
                        )}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex items-start gap-2">
                          <p className="min-w-0 flex-1 leading-snug font-semibold">
                            {i.name}
                            {i.variantLabel && <span className="block text-sm font-normal text-(--s-muted)">{i.variantLabel}</span>}
                          </p>
                          <button
                            type="button"
                            onClick={() => remove(i.key)}
                            aria-label={`Remove ${i.name}`}
                            className="-mt-1.5 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-(--s-muted) transition-colors hover:bg-(--s-text)/6 hover:text-(--s-text)"
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-2">
                          <Stepper
                            value={i.qty}
                            max={i.max}
                            onChange={(q) => setQty(i.key, q)}
                            label={i.name}
                          />
                          <span className="tabular font-mono text-[15px] font-medium">{formatNaira(i.qty * i.priceKobo)}</span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col gap-3 border-t border-(--s-text)/10 px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[15px] text-(--s-muted)">Total</span>
                    <span className="tabular font-mono text-xl font-semibold">{formatNaira(totalKobo)}</span>
                  </div>
                  <p className="text-sm text-(--s-muted)">Delivery is agreed with the seller.</p>
                  {orderLink ? (
                    <a
                      href={orderLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-13 items-center justify-center gap-2 rounded-xl bg-(--s-button) px-5 text-base font-semibold text-(--s-button-text) transition-opacity hover:opacity-90"
                    >
                      Send order on WhatsApp
                    </a>
                  ) : (
                    <p className="text-sm text-(--s-muted)">Contact the store to place this order.</p>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Stepper({
  value,
  max,
  onChange,
  label,
}: {
  value: number;
  max: number;
  onChange: (n: number) => void;
  label: string;
}) {
  return (
    <div className="flex items-center rounded-full border border-(--s-text)/15">
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label={`One less ${label}`}
        className="grid size-10 place-items-center rounded-full transition-colors hover:bg-(--s-text)/6 disabled:opacity-35"
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="tabular w-7 text-center text-[15px] font-semibold" aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label={`One more ${label}`}
        className="grid size-10 place-items-center rounded-full transition-colors hover:bg-(--s-text)/6 disabled:opacity-35"
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}
