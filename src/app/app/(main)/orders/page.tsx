import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plus } from "lucide-react";
import { cn } from "cn";
import { requireSeller } from "@/lib/auth";
import { expireOrders } from "@/lib/orders";
import { formatNaira } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/brand/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { OrderBadge, type OrderStateName } from "@/components/order-badge";
import { AutoRefresh } from "@/components/auto-refresh";

export const metadata: Metadata = { title: "Orders" };

type Row = {
  id: string;
  number: number;
  state: OrderStateName;
  source: "link" | "store" | "pos";
  buyer_name: string;
  total_kobo: number;
  created_at: string;
  order_items: { quantity: number }[];
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "unpaid", label: "Unpaid" },
  { key: "paid", label: "Paid" },
  { key: "shipped", label: "Sent" },
  { key: "completed", label: "Delivered" },
  { key: "closed", label: "Expired or cancelled" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];

const matches = (f: FilterKey, s: OrderStateName) =>
  f === "all" || (f === "closed" ? s === "expired" || s === "cancelled" : s === f);

const SOURCE = { link: "Chat link", store: "Store page", pos: "In person" } as const;

const day = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date(iso));

export default async function OrdersPage({ searchParams }: PageProps<"/app/orders">) {
  const { supabase, userId } = await requireSeller();
  await expireOrders(userId);
  const [{ show }, { data }] = await Promise.all([
    searchParams,
    supabase
      .from("orders")
      .select("id, number, state, source, buyer_name, total_kobo, created_at, order_items(quantity)")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false })
      .limit(500)
      .returns<Row[]>(),
  ]);
  const all = data ?? [];
  const filter: FilterKey = FILTERS.some((f) => f.key === show) ? (show as FilterKey) : "all";
  const list = all.filter((o) => matches(filter, o.state));

  const unpaid = all.filter((o) => o.state === "unpaid");
  const paid = all.filter((o) => o.state === "paid" || o.state === "shipped" || o.state === "completed");
  const toSend = all.filter((o) => o.state === "paid");
  const sum = (rows: Row[]) => rows.reduce((t, o) => t + o.total_kobo, 0);

  const newButton = (
    <Link href="/app/orders/new" className={buttonVariants({ size: "touch", className: "shrink-0" })}>
      <Plus aria-hidden />
      New order
    </Link>
  );

  return (
    <>
      {unpaid.length > 0 && <AutoRefresh every={8000} />}
      <PageHeader eyebrow={`${all.length} ${all.length === 1 ? "order" : "orders"}`} title="Orders" action={all.length ? newButton : undefined} />

      {all.length === 0 ? (
        <EmptyState
          title="No orders yet"
          action={
            <Link href="/app/orders/new" className={buttonVariants({ size: "touch", className: "w-full" })}>
              Make your first order
            </Link>
          }
        >
          Make an order for a buyer in your chats and send them the payment link. Orders from your store page show up here too.
        </EmptyState>
      ) : (
        <>
          <dl className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Waiting for payment" value={formatNaira(sum(unpaid))} note={`${unpaid.length} unpaid`} tone="text-unpaid" />
            <Stat label="Paid to you" value={formatNaira(sum(paid))} note={`${paid.length} paid`} tone="text-paid" />
            <Stat label="To send" value={String(toSend.length)} note={toSend.length ? "Paid, not sent yet" : "All sent"} />
            <Stat
              label="Expired or cancelled"
              value={String(all.filter((o) => o.state === "expired" || o.state === "cancelled").length)}
              note="Items went back on sale"
            />
          </dl>

          <nav aria-label="Filter orders" className="-mx-5 mb-4 overflow-x-auto px-5 md:mx-0 md:px-0">
            <ul className="flex w-max gap-2">
              {FILTERS.map((f) => {
                const n = all.filter((o) => matches(f.key, o.state)).length;
                const active = f.key === filter;
                return (
                  <li key={f.key}>
                    <Link
                      href={f.key === "all" ? "/app/orders" : `/app/orders?show=${f.key}`}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors",
                        active ? "border-ink bg-ink text-white" : "border-border bg-card hover:border-ink/30",
                      )}
                    >
                      {f.label}
                      <span className={cn("tabular", active ? "text-white/70" : "text-muted-foreground")}>{n}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {list.length === 0 ? (
            <p className="rounded-2xl border border-border bg-card px-5 py-10 text-center text-muted-foreground">No orders here.</p>
          ) : (
            <>
              {/* Phones and tablets: cards */}
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card lg:hidden">
                {list.map((o) => (
                  <li key={o.id}>
                    <Link href={`/app/orders/${o.id}`} className="flex items-center gap-3 p-4 transition-colors active:bg-muted">
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate font-semibold">{o.buyer_name}</span>
                          <span className="tabular shrink-0 text-sm text-muted-foreground">#{o.number}</span>
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {count(o)} · {SOURCE[o.source]} · {day(o.created_at)}
                        </span>
                      </span>
                      <span className="flex shrink-0 flex-col items-end gap-1">
                        <span className="tabular font-mono font-semibold">{formatNaira(o.total_kobo)}</span>
                        <OrderBadge state={o.state} />
                      </span>
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>

              {/* Laptops: a table */}
              <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
                <table className="w-full text-left text-[15px]">
                  <thead className="border-b border-border text-sm text-muted-foreground">
                    <tr>
                      <th scope="col" className="px-5 py-3 font-semibold">Order</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Buyer</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Items</th>
                      <th scope="col" className="px-5 py-3 font-semibold">From</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Date</th>
                      <th scope="col" className="px-5 py-3 text-right font-semibold">Total</th>
                      <th scope="col" className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {list.map((o) => (
                      <tr key={o.id} className="relative transition-colors hover:bg-muted/60">
                        <td className="tabular px-5 py-3.5 font-semibold">
                          <Link href={`/app/orders/${o.id}`} className="after:absolute after:inset-0">
                            #{o.number}
                          </Link>
                        </td>
                        <td className="max-w-56 truncate px-5 py-3.5">{o.buyer_name}</td>
                        <td className="px-5 py-3.5 text-muted-foreground">{count(o)}</td>
                        <td className="px-5 py-3.5 text-muted-foreground">{SOURCE[o.source]}</td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-muted-foreground">{day(o.created_at)}</td>
                        <td className="tabular px-5 py-3.5 text-right font-mono font-semibold">{formatNaira(o.total_kobo)}</td>
                        <td className="px-5 py-3.5">
                          <OrderBadge state={o.state} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </>
  );
}

function count(o: Row) {
  const n = o.order_items.reduce((t, i) => t + i.quantity, 0);
  return `${n} ${n === 1 ? "item" : "items"}`;
}

function Stat({ label, value, note, tone }: { label: string; value: string; note: string; tone?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl border border-border bg-card p-4">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className={cn("tabular truncate font-mono text-xl font-semibold md:text-2xl", tone)}>{value}</dd>
      <dd className="text-sm text-muted-foreground">{note}</dd>
    </div>
  );
}
