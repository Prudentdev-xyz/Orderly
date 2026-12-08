"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "cn";
import { formatNaira } from "@/lib/format";
import type { PublicVariant } from "@/lib/storefront";
import { useStore } from "../../store-context";
import { Stepper } from "../../cart-drawer";

const LOW = 3;

// Options, quantity and Add to cart. On phones the button sits in a bar
// fixed to the bottom of the screen, always in reach of the thumb.
export function BuyBox({
  product,
}: {
  product: { id: string; name: string; priceKobo: number; photo: string | null; stock: number; variants: PublicVariant[] };
}) {
  const { add, items, setCartOpen } = useStore();
  const hasOptions = product.variants.length > 0;
  const [variantId, setVariantId] = useState<string | null>(
    product.variants.length === 1 && product.variants[0].stock > 0 ? product.variants[0].id : null,
  );
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [needOption, setNeedOption] = useState(false);

  const variant = product.variants.find((v) => v.id === variantId) ?? null;
  const stock = hasOptions ? (variant?.stock ?? product.stock) : product.stock;
  // What's already in the cart counts against the stock.
  const key = variant ? `${product.id}:${variant.id}` : product.id;
  const inCart = items.find((i) => i.key === key)?.qty ?? 0;
  const left = Math.max(0, stock - inCart);
  const soldOut = product.stock === 0;
  const max = Math.max(1, left);

  const onAdd = () => {
    if (hasOptions && !variant) {
      setNeedOption(true);
      return;
    }
    if (left === 0) return;
    add(
      {
        productId: product.id,
        variantId: variant?.id ?? null,
        name: product.name,
        variantLabel: variant?.label ?? null,
        priceKobo: product.priceKobo,
        photo: product.photo,
        max: stock,
      },
      Math.min(qty, left),
    );
    setQty(1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <div className="flex flex-col gap-5">
      {hasOptions && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="mb-2.5 text-sm font-semibold">
            Choose an option
            {needOption && !variant && <span className="ml-2 font-medium text-(--s-button)">Pick one first</span>}
          </legend>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const on = v.id === variantId;
              const out = v.stock === 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={on}
                  disabled={out}
                  onClick={() => {
                    setVariantId(v.id);
                    setNeedOption(false);
                    setQty(1);
                  }}
                  className={cn(
                    "h-11 min-w-12 rounded-xl border px-4 text-[15px] font-semibold transition-colors",
                    on
                      ? "border-(--s-button) bg-(--s-button) text-(--s-button-text)"
                      : "border-(--s-text)/15 hover:border-(--s-text)/40",
                    out && "cursor-not-allowed line-through opacity-40",
                  )}
                >
                  {v.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <StockLine soldOut={soldOut} stock={stock} chosen={!hasOptions || Boolean(variant)} />

      {!soldOut && (
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Quantity</span>
          <Stepper value={Math.min(qty, max)} max={max} onChange={setQty} label={product.name} />
        </div>
      )}

      <div
        data-buy-bar=""
        className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-(--s-text)/10 bg-(--s-bg)/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-md md:static md:flex-col md:items-stretch md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none"
      >
        <span className="tabular shrink-0 text-lg font-semibold md:hidden">{formatNaira(product.priceKobo)}</span>
        <button
          type="button"
          onClick={onAdd}
          disabled={soldOut || (Boolean(variant) || !hasOptions ? left === 0 : false)}
          className="flex h-13 flex-1 items-center justify-center gap-2 rounded-xl bg-(--s-button) px-5 text-base font-semibold text-(--s-button-text) transition-opacity hover:opacity-90 disabled:opacity-45 md:h-14 md:flex-none"
        >
          {added ? (
            <>
              <Check className="size-5" aria-hidden />
              Added
            </>
          ) : soldOut ? (
            "Sold out"
          ) : left === 0 && (variant || !hasOptions) ? (
            "All in your cart"
          ) : (
            "Add to cart"
          )}
        </button>
        {inCart > 0 && (
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="hidden h-12 items-center justify-center rounded-xl border border-(--s-text)/15 text-base font-semibold transition-colors hover:bg-(--s-text)/6 md:flex"
          >
            View cart · {inCart} in it
          </button>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {added ? `${product.name} added to your cart` : ""}
      </p>
    </div>
  );
}

function StockLine({ soldOut, stock, chosen }: { soldOut: boolean; stock: number; chosen: boolean }) {
  if (soldOut) return <p className="text-[15px] font-semibold">Sold out for now</p>;
  if (!chosen) return null;
  if (stock === 0) return <p className="text-[15px] font-semibold">This option is sold out</p>;
  if (stock <= LOW) return <p className="text-[15px] font-semibold">Only {stock} left</p>;
  return <p className="text-[15px] text-(--s-muted)">In stock</p>;
}
