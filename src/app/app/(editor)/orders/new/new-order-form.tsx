"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Banknote, ImageIcon, Loader2, Minus, Plus, QrCode, Search, Trash2 } from "lucide-react";
import { cn } from "cn";
import { formatNaira, nairaToKobo } from "@/lib/format";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldError, Hint, Input, Label } from "@/components/ui/field";
import { createLinkOrder, createPosSale, type NewOrderState } from "../../../orders-actions";

export type PickProduct = {
  id: string;
  name: string;
  priceKobo: number;
  photo: string | null;
  stock: number;
  variants: { id: string; label: string; stock: number }[];
};

type Line = { key: string; productId: string; variantId: string | null; name: string; label: string | null; priceKobo: number; max: number; qty: number };

// Pick products, enter the buyer, and the order is made with a payment link
// to send in the chat. In "pos" mode (selling in person) the buyer details
// are optional and the seller takes cash or a Paystack payment on the spot.
export function NewOrderForm({
  products,
  delivery: initialDelivery = "",
  mode = "link",
}: {
  products: PickProduct[];
  delivery?: string;
  mode?: "link" | "pos";
}) {
  const pos = mode === "pos";
  const [lines, setLines] = useState<Line[]>([]);
  const [query, setQuery] = useState("");
  const [delivery, setDelivery] = useState(initialDelivery);
  const items = lines.map((l) => ({ productId: l.productId, variantId: l.variantId, quantity: l.qty }));
  const [state, action, pending] = useActionState<NewOrderState, FormData>((pos ? createPosSale : createLinkOrder).bind(null, items), {});

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? products.filter((p) => p.name.toLowerCase().includes(q)) : products;
  }, [products, query]);

  function add(p: PickProduct, v: PickProduct["variants"][number] | null) {
    const key = v ? `${p.id}:${v.id}` : p.id;
    const max = v ? v.stock : p.stock;
    setLines((ls) => {
      const found = ls.find((l) => l.key === key);
      if (found) return ls.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + 1, max) } : l));
      return [...ls, { key, productId: p.id, variantId: v?.id ?? null, name: p.name, label: v?.label ?? null, priceKobo: p.priceKobo, max, qty: 1 }];
    });
  }
  const setQty = (key: string, qty: number) =>
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, l.max) } : l))));

  const subtotal = lines.reduce((t, l) => t + l.priceKobo * l.qty, 0);
  const deliveryKobo = !pos && delivery.trim() ? (nairaToKobo(delivery) ?? 0) : 0;

  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 px-5 py-16 text-center">
        <p className="max-w-xs text-muted-foreground">Add a product first. Orders are made from your products, so prices and stock stay right.</p>
        <Link href="/app/products/new" className={buttonVariants({ size: "touch" })}>
          Add a product
        </Link>
      </div>
    );
  }

  return (
    <form action={action} className="flex flex-1 flex-col md:pt-6" noValidate>
      <div className="flex flex-col gap-8 px-5 py-6 md:grid md:grid-cols-[minmax(0,1fr)_360px] md:items-start md:gap-8 md:px-0 md:py-0">
        <section aria-labelledby="pick" className="flex flex-col gap-3">
          <h2 id="pick" className="text-lg font-semibold">
            1. Pick products
          </h2>
          <label className="relative">
            <span className="sr-only">Search products</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="pl-11" />
          </label>
          <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {shown.map((p) => (
              <li key={p.id} className="flex flex-col gap-2 p-3">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-mist">
                    {p.photo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
                      <img src={p.photo} alt="" className="size-full object-cover" loading="lazy" />
                    ) : (
                      <ImageIcon className="size-5 text-ink/40" aria-hidden />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{p.name}</span>
                    <span className="tabular font-mono text-sm">{formatNaira(p.priceKobo)}</span>
                    {!p.variants.length && <span className="text-sm text-muted-foreground"> · {p.stock ? `${p.stock} left` : "Sold out"}</span>}
                  </span>
                  {!p.variants.length && (
                    <Button type="button" variant="outline" size="touch" className="h-11 px-4" disabled={p.stock === 0} onClick={() => add(p, null)} aria-label={`Add ${p.name}`}>
                      <Plus aria-hidden />
                      Add
                    </Button>
                  )}
                </div>
                {p.variants.length > 0 && (
                  <div className="flex flex-wrap gap-2 pl-15">
                    {p.variants.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        disabled={v.stock === 0}
                        onClick={() => add(p, v)}
                        className="flex h-10 items-center gap-1.5 rounded-full border border-border px-3.5 text-sm font-semibold transition-colors hover:border-ink/30 disabled:opacity-40"
                        aria-label={`Add ${p.name}, ${v.label}`}
                      >
                        <Plus className="size-4" aria-hidden />
                        {v.label}
                        <span className="tabular font-normal text-muted-foreground">{v.stock ? v.stock : "sold out"}</span>
                      </button>
                    ))}
                  </div>
                )}
              </li>
            ))}
            {shown.length === 0 && <li className="p-6 text-center text-muted-foreground">No product matches.</li>}
          </ul>
        </section>

        <div className="flex flex-col gap-8 md:sticky md:top-24">
          <section aria-labelledby="in-order" className="flex flex-col gap-3">
            <h2 id="in-order" className="text-lg font-semibold">
              In this order
            </h2>
            {lines.length === 0 ? (
              <p className={cn("rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground", state.fields?.items && "border-danger text-danger")}>
                {state.fields?.items ?? "Nothing yet. Tap Add on a product."}
              </p>
            ) : (
              <ul className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-card">
                {lines.map((l) => (
                  <li key={l.key} className="flex items-center gap-3 p-3">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">{l.name}</span>
                      <span className="text-sm text-muted-foreground">
                        {l.label ? `${l.label} · ` : ""}
                        <span className="tabular font-mono">{formatNaira(l.priceKobo * l.qty)}</span>
                      </span>
                    </span>
                    <div className="flex items-center rounded-full border border-border">
                      <button type="button" onClick={() => setQty(l.key, l.qty - 1)} className="grid size-10 place-items-center rounded-full hover:bg-muted" aria-label={l.qty === 1 ? `Remove ${l.name}` : `One less ${l.name}`}>
                        {l.qty === 1 ? <Trash2 className="size-4" aria-hidden /> : <Minus className="size-4" aria-hidden />}
                      </button>
                      <span className="tabular w-7 text-center font-semibold" aria-live="polite">
                        {l.qty}
                      </span>
                      <button type="button" onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= l.max} className="grid size-10 place-items-center rounded-full hover:bg-muted disabled:opacity-40" aria-label={`One more ${l.name}`}>
                        <Plus className="size-4" aria-hidden />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section aria-labelledby="buyer" className="flex flex-col gap-4">
            <h2 id="buyer" className="text-lg font-semibold">
              2. Buyer {pos && <span className="text-base font-normal text-muted-foreground">(optional)</span>}
            </h2>
            {pos && <Hint className="-mt-2">Add their phone number to keep them in your customers.</Hint>}
            <Field>
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" autoComplete="off" placeholder="Femi Adeyemi" aria-invalid={Boolean(state.fields?.name) || undefined} />
              <FieldError>{state.fields?.name}</FieldError>
            </Field>
            <Field>
              <Label htmlFor="phone">Phone (WhatsApp)</Label>
              <Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="off" placeholder="0803 123 4567" aria-invalid={Boolean(state.fields?.phone) || undefined} />
              <FieldError>{state.fields?.phone}</FieldError>
            </Field>
            {!pos && (
            <Field>
              <Label htmlFor="delivery">
                Delivery (₦) <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Input id="delivery" name="delivery" inputMode="decimal" placeholder="0" value={delivery} onChange={(e) => setDelivery(e.target.value)} aria-invalid={Boolean(state.fields?.delivery) || undefined} />
              <Hint>Your store&apos;s fee is filled in. Change it for this buyer if you need to.</Hint>
              <FieldError>{state.fields?.delivery}</FieldError>
            </Field>
            )}
          </section>

          <div className="sticky bottom-0 z-20 -mx-5 flex flex-col gap-3 border-t border-border bg-background/95 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur md:static md:mx-0 md:rounded-2xl md:border md:bg-card md:p-4">
            <div className="flex items-baseline justify-between">
              <span className="font-semibold">Total</span>
              <span className="tabular font-mono text-xl font-semibold">{formatNaira(subtotal + deliveryKobo)}</span>
            </div>
            <FieldError>{state.error}</FieldError>
            {pos ? (
              <div className="grid grid-cols-2 gap-2">
                <Button type="submit" name="pay" value="cash" size="touch" disabled={pending} className="px-3">
                  {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Banknote aria-hidden />}
                  Cash received
                </Button>
                <Button type="submit" name="pay" value="paystack" variant="outline" size="touch" disabled={pending} className="bg-card px-3">
                  <QrCode aria-hidden />
                  Paystack
                </Button>
              </div>
            ) : (
              <Button type="submit" size="touch" disabled={pending}>
                {pending && <Loader2 className="animate-spin" aria-hidden />}
                Create order and payment link
              </Button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
