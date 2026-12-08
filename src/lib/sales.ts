import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { expireOrders } from "@/lib/orders";

// Sales numbers for the seller's Home and Sales pages. Money counts only
// orders that are paid (by Paystack or recorded cash). Days are Lagos days.

const LAGOS_OFFSET_MS = 60 * 60 * 1000; // West Africa Time, UTC+1, no summer time
const dayKey = (d: Date) => new Date(d.getTime() + LAGOS_OFFSET_MS).toISOString().slice(0, 10);

export type Summary = {
  today: { kobo: number; count: number };
  week: { kobo: number; count: number };
  month: { kobo: number; count: number };
  allTime: { kobo: number; count: number };
  owed: { kobo: number; count: number };
  toSend: number;
  bySource: { online: number; inPerson: number };
  days: { key: string; label: string; kobo: number }[];
  topProducts: { name: string; quantity: number; kobo: number }[];
  recent: { id: string; number: number; buyerName: string; totalKobo: number; state: string; source: string; createdAt: string }[];
};

type Row = {
  id: string;
  number: number;
  state: string;
  source: string;
  buyer_name: string;
  total_kobo: number;
  created_at: string;
  paid_at: string | null;
  order_items: { product_name: string; quantity: number; unit_price_kobo: number }[];
};

const PAID = new Set(["paid", "shipped", "completed"]);

export async function salesSummary(sellerId: string): Promise<Summary> {
  await expireOrders(sellerId);
  const { data } = await createAdminClient()
    .from("orders")
    .select("id, number, state, source, buyer_name, total_kobo, created_at, paid_at, order_items(product_name, quantity, unit_price_kobo)")
    .eq("seller_id", sellerId)
    .order("created_at", { ascending: false })
    .limit(2000)
    .returns<Row[]>();
  const rows = data ?? [];
  const paid = rows.filter((o) => PAID.has(o.state) && o.paid_at);

  const now = new Date();
  const today = dayKey(now);
  // Week starts Monday (Lagos).
  const lagosNow = new Date(now.getTime() + LAGOS_OFFSET_MS);
  const sinceMonday = (lagosNow.getUTCDay() + 6) % 7;
  const weekStart = dayKey(new Date(now.getTime() - sinceMonday * 86400000));
  const monthStart = today.slice(0, 8) + "01";

  const sum = (list: Row[]) => ({ kobo: list.reduce((t, o) => t + o.total_kobo, 0), count: list.length });
  const paidOn = (o: Row) => dayKey(new Date(o.paid_at!));

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getTime() - (6 - i) * 86400000);
    const key = dayKey(d);
    return {
      key,
      label: i === 6 ? "Today" : new Intl.DateTimeFormat("en-NG", { weekday: "short", timeZone: "Africa/Lagos" }).format(d),
      kobo: paid.filter((o) => paidOn(o) === key).reduce((t, o) => t + o.total_kobo, 0),
    };
  });

  const products = new Map<string, { name: string; quantity: number; kobo: number }>();
  for (const o of paid) {
    for (const i of o.order_items) {
      const p = products.get(i.product_name) ?? { name: i.product_name, quantity: 0, kobo: 0 };
      p.quantity += i.quantity;
      p.kobo += i.quantity * i.unit_price_kobo;
      products.set(i.product_name, p);
    }
  }

  const unpaid = rows.filter((o) => o.state === "unpaid");
  return {
    today: sum(paid.filter((o) => paidOn(o) === today)),
    week: sum(paid.filter((o) => paidOn(o) >= weekStart)),
    month: sum(paid.filter((o) => paidOn(o) >= monthStart)),
    allTime: sum(paid),
    owed: sum(unpaid),
    toSend: rows.filter((o) => o.state === "paid").length,
    bySource: {
      online: paid.filter((o) => o.source !== "pos").reduce((t, o) => t + o.total_kobo, 0),
      inPerson: paid.filter((o) => o.source === "pos").reduce((t, o) => t + o.total_kobo, 0),
    },
    days,
    topProducts: [...products.values()].sort((a, b) => b.kobo - a.kobo).slice(0, 5),
    recent: rows.slice(0, 5).map((o) => ({
      id: o.id,
      number: o.number,
      buyerName: o.buyer_name,
      totalKobo: o.total_kobo,
      state: o.state,
      source: o.source,
      createdAt: o.created_at,
    })),
  };
}
