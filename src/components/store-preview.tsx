import { ImageIcon, MessageCircle, Search, ShoppingBag } from "lucide-react";
import type { StoreTheme } from "@/lib/themes";
import { formatNaira } from "@/lib/format";
import { PoweredBy } from "@/components/brand/powered-by";

export type PreviewProduct = { id: string; name: string; priceKobo: number; photo: string | null; soldOut: boolean };

// A small, live picture of the seller's store page in her chosen theme, using
// her own logo, cover, categories and products. Phase 3 builds the real page
// from the same theme values.
export function StorePreview({
  theme,
  name,
  about,
  logoUrl,
  coverUrl,
  categories,
  products,
}: {
  theme: StoreTheme;
  name: string;
  about: string;
  logoUrl: string | null;
  coverUrl: string | null;
  categories: string[];
  products: PreviewProduct[];
}) {
  const tabs = ["All", ...categories].slice(0, 4);
  const items = products.length
    ? products.slice(0, 4)
    : [1, 2, 3, 4].map((i) => ({ id: `p${i}`, name: "Your product", priceKobo: 1500000, photo: null, soldOut: false }));

  return (
    <div
      className="relative overflow-hidden rounded-[28px] border-[6px] border-ink shadow-lg"
      style={{ background: theme.bg, color: theme.text }}
      aria-label={`Preview of ${name || "your store"} in ${theme.name}`}
      role="img"
    >
      {/* Header: logo, name, search, cart */}
      <div className="flex items-center gap-2 px-3 py-2.5">
        <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-lg" style={{ background: theme.card }}>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- preview
            <img src={logoUrl} alt="" className="size-full object-cover" />
          ) : (
            <span className="text-xs font-bold">{(name || "S").charAt(0).toUpperCase()}</span>
          )}
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">{name || "Your store"}</span>
        <Search className="size-4" aria-hidden />
        <span className="relative">
          <ShoppingBag className="size-4" aria-hidden />
          <span
            className="absolute -top-1.5 -right-1.5 grid size-3.5 place-items-center rounded-full text-[8px] font-bold"
            style={{ background: theme.button, color: theme.buttonText }}
          >
            2
          </span>
        </span>
      </div>

      {/* Cover with the store name over it */}
      <div className="relative mx-3 aspect-[3/1.3] overflow-hidden rounded-xl" style={{ background: theme.card }}>
        {coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- preview
          <img src={coverUrl} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        <div className="absolute inset-x-3 bottom-2.5 text-white">
          <p className="truncate text-base leading-tight font-semibold tracking-[-0.01em]">{name || "Your store"}</p>
          {about && <p className="line-clamp-1 text-[11px] opacity-90">{about}</p>}
        </div>
      </div>

      {/* Category tabs */}
      <div className="flex gap-1.5 overflow-hidden px-3 pt-3">
        {tabs.map((t, i) => (
          <span
            key={t}
            className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap"
            style={i === 0 ? { background: theme.button, color: theme.buttonText } : { background: theme.card, color: theme.text }}
          >
            {t}
          </span>
        ))}
      </div>

      {/* Product grid */}
      <div className="grid grid-cols-2 gap-2 p-3">
        {items.map((p) => (
          <div key={p.id} className="flex flex-col gap-1">
            <div className="relative grid aspect-square place-items-center overflow-hidden rounded-lg" style={{ background: theme.card }}>
              {p.photo ? (
                // eslint-disable-next-line @next/next/no-img-element -- preview
                <img src={p.photo} alt="" className="absolute inset-0 size-full object-cover" />
              ) : (
                <ImageIcon className="size-5 opacity-40" aria-hidden />
              )}
              {p.soldOut && (
                <span className="absolute top-1 left-1 rounded-full bg-white px-1.5 py-0.5 text-[9px] font-bold text-[#111111]">
                  Sold out
                </span>
              )}
            </div>
            <p className="truncate text-[11px] font-medium">{p.name}</p>
            <p className="text-[11px] font-semibold" style={{ color: theme.muted }}>
              {formatNaira(p.priceKobo)}
            </p>
          </div>
        ))}
      </div>

      <div className="flex justify-center px-3 pb-3">
        <span
          className="w-full rounded-lg py-2 text-center text-xs font-semibold"
          style={{ background: theme.button, color: theme.buttonText }}
        >
          Add to cart
        </span>
      </div>

      <div className="flex justify-center pb-3 [&_a]:pointer-events-none">
        <PoweredBy tone={theme.dark ? "light" : "dark"} />
      </div>

      {/* Floating WhatsApp button */}
      <span className="absolute right-3 bottom-24 grid size-9 place-items-center rounded-full bg-[#25D366] text-white shadow-md">
        <MessageCircle className="size-5" aria-hidden />
      </span>
    </div>
  );
}
