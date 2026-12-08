"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, X } from "lucide-react";
import { cn } from "cn";
import { useStore } from "./store-context";

export function StoreHeader({ name, logoUrl }: { name: string; logoUrl: string | null }) {
  const { slug, count, setCartOpen, query, setQuery } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const home = `/s/${slug}`;
  const [searchOpen, setSearchOpen] = useState(false);
  const mobileInput = useRef<HTMLInputElement>(null);

  // Search filters the product grid on the store home; from a product page,
  // typing takes the buyer back there.
  const onSearch = (q: string) => {
    setQuery(q);
    if (pathname !== home) router.push(home);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-(--s-text)/10 bg-(--s-bg)/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 md:h-[72px] md:gap-6 md:px-6 lg:px-8">
        <Link href={home} onClick={() => setQuery("")} className="flex min-w-0 items-center gap-2.5 md:shrink-0">
          <Logo name={name} logoUrl={logoUrl} />
          <span className="truncate text-base font-semibold tracking-[-0.01em] md:text-lg">{name}</span>
        </Link>

        {/* Tablet and laptop: the search box sits in the header. */}
        <label className="relative ml-auto hidden w-full max-w-sm md:block">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-(--s-muted)" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={`Search ${name}`}
            className="h-11 w-full rounded-full border border-(--s-text)/12 bg-(--s-card) pr-4 pl-10 text-[15px] text-(--s-text) outline-none placeholder:text-(--s-muted) focus-visible:border-(--s-button) focus-visible:ring-2 focus-visible:ring-(--s-button)/30"
          />
        </label>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <button
            type="button"
            onClick={() => {
              setSearchOpen((o) => !o);
              requestAnimationFrame(() => mobileInput.current?.focus());
            }}
            aria-label="Search products"
            aria-expanded={searchOpen}
            className="grid size-11 place-items-center rounded-full transition-colors hover:bg-(--s-text)/6 md:hidden"
          >
            {searchOpen ? <X className="size-5" aria-hidden /> : <Search className="size-5" aria-hidden />}
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart, empty"}
            className="relative flex h-11 items-center gap-2 rounded-full px-3 transition-colors hover:bg-(--s-text)/6"
          >
            <ShoppingBag className="size-5" aria-hidden />
            <span className="hidden text-[15px] font-semibold lg:inline">Cart</span>
            {count > 0 && (
              <span className="tabular absolute top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-(--s-button) px-1 text-[11px] font-bold text-(--s-button-text) lg:static lg:h-6 lg:min-w-6 lg:text-xs">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Phones: search opens as a row under the header. */}
      <div className={cn("px-4 pb-3 md:hidden", !searchOpen && "hidden")}>
        <label className="relative block">
          <span className="sr-only">Search products</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-(--s-muted)" aria-hidden />
          <input
            ref={mobileInput}
            type="search"
            value={query}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={`Search ${name}`}
            className="h-12 w-full rounded-full border border-(--s-text)/12 bg-(--s-card) pr-4 pl-10 text-base text-(--s-text) outline-none placeholder:text-(--s-muted) focus-visible:border-(--s-button)"
          />
        </label>
      </div>
    </header>
  );
}

export function Logo({ name, logoUrl, className }: { name: string; logoUrl: string | null; className?: string }) {
  return (
    <span className={cn("grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-(--s-card) md:size-10", className)}>
      {logoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
        <img src={logoUrl} alt="" className="size-full object-cover" />
      ) : (
        <span className="text-sm font-bold">{name.charAt(0).toUpperCase()}</span>
      )}
    </span>
  );
}
