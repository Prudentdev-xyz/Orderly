"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ImageIcon, SearchX } from "lucide-react";
import { cn } from "cn";
import { formatNaira } from "@/lib/format";
import type { PublicProduct } from "@/lib/storefront";
import { productPath } from "@/lib/seo";
import { useStore } from "./store-context";

const LOW = 3;

// Category tabs, search results and the product grid:
// 2 per row on phones, 3 on tablets, 4 on laptops.
export function Catalog({
  categories,
  products,
  storeName,
}: {
  categories: { id: string; name: string }[];
  products: PublicProduct[];
  storeName: string;
}) {
  const { slug, query, setQuery } = useStore();
  const [tab, setTab] = useState<string>("all");

  // Only show tabs that have something in them.
  const tabs = useMemo(
    () => categories.filter((c) => products.some((p) => p.categoryId === c.id)),
    [categories, products],
  );
  const q = query.trim().toLowerCase();
  const shown = products.filter(
    (p) => (q ? p.name.toLowerCase().includes(q) : tab === "all" || p.categoryId === tab),
  );

  if (products.length === 0) {
    return (
      <p className="py-20 text-center text-lg text-(--s-muted)">{storeName} is adding products. Check back soon.</p>
    );
  }

  return (
    <div className="mt-6 md:mt-8">
      {q ? (
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-[-0.01em]" aria-live="polite">
            {shown.length} {shown.length === 1 ? "result" : "results"} for “{query.trim()}”
          </h2>
          <button type="button" onClick={() => setQuery("")} className="shrink-0 text-[15px] font-semibold underline underline-offset-4">
            Clear
          </button>
        </div>
      ) : (
        tabs.length > 0 && (
          <div
            role="tablist"
            aria-label="Categories"
            className="sticky top-16 z-20 -mx-4 flex gap-2 overflow-x-auto bg-(--s-bg) px-4 py-3 [scrollbar-width:none] md:static md:mx-0 md:flex-wrap md:px-0 [&::-webkit-scrollbar]:hidden"
          >
            {[{ id: "all", name: "All" }, ...tabs].map((c) => {
              const on = tab === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setTab(c.id)}
                  className={cn(
                    "h-10 shrink-0 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors",
                    on
                      ? "bg-(--s-button) text-(--s-button-text)"
                      : "bg-(--s-card) text-(--s-text) hover:bg-(--s-text)/10",
                  )}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
        )
      )}

      {shown.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <SearchX className="size-8 text-(--s-muted)" aria-hidden />
          <p className="text-lg font-semibold">Nothing matches that</p>
          <p className="text-[15px] text-(--s-muted)">Try another word, or browse all products.</p>
        </div>
      ) : (
        <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 md:mt-6 md:gap-x-5 md:gap-y-9 lg:grid-cols-4">
          {shown.map((p, i) => (
            <li key={p.id}>
              <ProductCard p={p} href={productPath(slug, p.name, p.id)} eager={i < 4} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProductCard({ p, href, eager }: { p: PublicProduct; href: string; eager: boolean }) {
  const soldOut = p.stock === 0;
  return (
    <Link href={href} className="group flex flex-col gap-2.5">
      <span className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl bg-(--s-card)">
        {p.photos[0] ? (
          // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
          <img
            src={p.photos[0]}
            alt={p.name}
            loading={eager ? "eager" : "lazy"}
            className={cn(
              "absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]",
              soldOut && "opacity-60",
            )}
          />
        ) : (
          <ImageIcon className="size-7 opacity-35" aria-hidden />
        )}
        {soldOut ? (
          <Badge>Sold out</Badge>
        ) : (
          p.stock <= LOW && <Badge>Only {p.stock} left</Badge>
        )}
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="line-clamp-2 text-[15px] leading-snug font-medium group-hover:underline group-hover:underline-offset-4 md:text-base">
          {p.name}
        </span>
        <span className="tabular text-[15px] font-semibold md:text-base">{formatNaira(p.priceKobo)}</span>
        {p.variants.length > 1 && (
          <span className="text-sm text-(--s-muted)">{p.variants.length} options</span>
        )}
      </span>
    </Link>
  );
}

// White pill with dark text, so it reads on any photo and any theme.
function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="absolute top-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-[#111111] shadow-sm">
      {children}
    </span>
  );
}
