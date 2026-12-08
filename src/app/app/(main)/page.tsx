import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Check, ChevronRight, Plus, ShoppingBag } from "lucide-react";
import { cn } from "cn";
import { requireSeller } from "@/lib/auth";
import { salesSummary } from "@/lib/sales";
import { formatNaira } from "@/lib/format";
import { AutoRefresh } from "@/components/auto-refresh";
import { OrderBadge, type OrderStateName } from "@/components/order-badge";
import { CopyLink } from "@/components/copy-link";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const { supabase, seller, store, userId } = await requireSeller();
  const [{ count: products }, h, sales] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", store.id),
    headers(),
    salesSummary(userId),
  ]);
  const host = h.get("host") ?? "orderly-ecru.vercel.app";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const storeUrl = `${proto}://${host}/s/${store.slug}`;
  const firstName = seller.name.split(" ")[0];

  const steps = [
    {
      done: (products ?? 0) > 0,
      title: "Add your products",
      detail:
        (products ?? 0) > 0
          ? `${products} added. Add more any time.`
          : "Name, price, photo and stock.",
      href: products ? "/app/products" : "/app/products/new",
    },
    {
      done: Boolean(store.logo_path && store.cover_path),
      title: "Add your logo and cover photo",
      detail: "Then pick a colour theme.",
      href: "/app/store",
    },
    {
      done: store.published,
      title: "Publish your store",
      detail: "Your link works for buyers once it's on.",
      href: "/app/store",
    },
  ];
  const left = steps.filter((s) => !s.done).length;

  const when = (iso: string) =>
    new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date(iso));

  return (
    <>
      {sales.owed.count > 0 && <AutoRefresh every={10000} />}
      <PageHeader eyebrow={`Hi, ${firstName}`} title={store.name} />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile href="/app/sales" label="Sales today" value={formatNaira(sales.today.kobo)} note={`${sales.today.count} paid`} tone="text-paid" />
        <Tile href="/app/orders?show=unpaid" label="Waiting for payment" value={formatNaira(sales.owed.kobo)} note={`${sales.owed.count} unpaid`} tone={sales.owed.count ? "text-unpaid" : undefined} />
        <Tile href="/app/orders?show=paid" label="To send" value={String(sales.toSend)} note={sales.toSend ? "Paid, not sent yet" : "All sent"} />
        <Tile href="/app/sales" label="This week" value={formatNaira(sales.week.kobo)} note={`${sales.week.count} paid · since Monday`} />
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3 md:max-w-md">
        <Link href="/app/orders/new" className="flex h-14 items-center justify-center gap-2 rounded-2xl bg-ink px-4 font-semibold text-white transition-opacity hover:opacity-90">
          <Plus className="size-5" aria-hidden />
          New order
        </Link>
        <Link href="/app/sell" className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-border bg-card px-4 font-semibold transition-colors hover:border-ink/20">
          <ShoppingBag className="size-5" aria-hidden />
          Sell in person
        </Link>
      </div>

      {sales.recent.length > 0 && (
        <section aria-labelledby="recent" className="mb-8">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="recent" className="text-xl leading-7 font-semibold tracking-[-0.01em]">Recent orders</h2>
            <Link href="/app/orders" className="text-sm font-semibold text-link">See all</Link>
          </div>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {sales.recent.map((o) => (
              <li key={o.id}>
                <Link href={`/app/orders/${o.id}`} className="flex items-center gap-3 p-4 transition-colors hover:bg-muted/60 active:bg-muted">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {o.buyerName} <span className="tabular font-normal text-muted-foreground">#{o.number}</span>
                    </span>
                    <span className="text-sm text-muted-foreground">{when(o.createdAt)}</span>
                  </span>
                  <span className="tabular font-mono font-semibold">{formatNaira(o.totalKobo)}</span>
                  <OrderBadge state={o.state as OrderStateName} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-10">
      <section className="rounded-3xl bg-ink p-5 text-paper md:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-sky">Your store link</p>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold",
              store.published ? "bg-aqua text-ink" : "bg-[#fbbf24]/15 text-[#fbbf24]",
            )}
          >
            {store.published ? "Live" : "Not live yet"}
          </span>
        </div>
        <p className="mt-2 mb-5 text-lg font-semibold break-all">
          {host}/s/{store.slug}
        </p>
        <CopyLink url={storeUrl} title={store.name} />
      </section>

      {left > 0 && (
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl leading-7 font-semibold tracking-[-0.01em]">Get your store ready</h2>
          <span className="tabular text-sm text-muted-foreground">
            {left === 0 ? "All done" : `${3 - left} of 3`}
          </span>
        </div>
        <ol className="flex flex-col gap-3">
          {steps.map((s) => (
            <li key={s.title}>
              <Link
                href={s.href}
                className="flex min-h-18 items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-ink/20 active:bg-muted"
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border-2",
                    s.done ? "border-paid bg-paid text-white" : "border-border",
                  )}
                >
                  {s.done && <Check className="size-4" strokeWidth={3} aria-label="Done" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn("font-semibold", s.done && "text-muted-foreground line-through")}>
                    {s.title}
                  </span>
                  <span className="text-sm text-muted-foreground">{s.detail}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      )}
      </div>
    </>
  );
}

function Tile({ href, label, value, note, tone }: { href: string; label: string; value: string; note: string; tone?: string }) {
  return (
    <Link href={href} className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-ink/20 active:bg-muted">
      <span className="text-sm font-semibold text-muted-foreground">{label}</span>
      <span className={cn("tabular truncate font-mono text-xl font-semibold md:text-2xl", tone)}>{value}</span>
      <span className="text-sm text-muted-foreground">{note}</span>
    </Link>
  );
}
