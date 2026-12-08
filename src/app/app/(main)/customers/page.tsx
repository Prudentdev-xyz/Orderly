import type { Metadata } from "next";
import { MessageCircle, Phone } from "lucide-react";
import { requireSeller } from "@/lib/auth";
import { displayPhone, formatNaira } from "@/lib/format";
import { whatsappLink } from "@/lib/whatsapp";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/brand/empty-state";

export const metadata: Metadata = { title: "Customers" };

type Row = {
  id: string;
  name: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
  orders: { state: string; total_kobo: number; created_at: string }[];
};

const PAID = new Set(["paid", "shipped", "completed"]);
const day = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date(iso));

// Built by itself from orders and the "Hear about new stock" box on the store.
export default async function CustomersPage() {
  const { supabase, userId, store } = await requireSeller();
  const { data } = await supabase
    .from("customers")
    .select("id, name, phone, email, created_at, orders(state, total_kobo, created_at)")
    .eq("seller_id", userId)
    .returns<Row[]>();

  const list = (data ?? [])
    .map((c) => {
      const paid = c.orders.filter((o) => PAID.has(o.state));
      const last = c.orders.map((o) => o.created_at).sort().at(-1) ?? null;
      return {
        ...c,
        paidCount: paid.length,
        spent: paid.reduce((t, o) => t + o.total_kobo, 0),
        last,
      };
    })
    .sort((a, b) => b.spent - a.spent || (b.last ?? b.created_at).localeCompare(a.last ?? a.created_at));

  const buyers = list.filter((c) => c.paidCount > 0).length;

  return (
    <>
      <PageHeader eyebrow={`${list.length} ${list.length === 1 ? "person" : "people"} · ${buyers} paid`} title="Customers" />

      {list.length === 0 ? (
        <EmptyState title="No customers yet">
          Everyone who orders from you, or leaves their number on your store, shows up here with what they&apos;ve spent.
        </EmptyState>
      ) : (
        <>
          {/* Phones and tablets: cards */}
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card lg:hidden">
            {list.map((c) => (
              <li key={c.id} className="flex items-center gap-3 p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-mist font-semibold text-deep-sea" aria-hidden>
                  {(c.name ?? c.phone ?? "?").replace("+", "").charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{c.name ?? displayPhone(c.phone)}</span>
                  <span className="block text-sm text-muted-foreground">
                    {c.paidCount ? `${c.paidCount} paid ${c.paidCount === 1 ? "order" : "orders"}` : c.orders.length ? "Ordered, not paid yet" : "Wants news of new stock"}
                  </span>
                </span>
                <span className="tabular shrink-0 font-mono font-semibold">{formatNaira(c.spent)}</span>
                <Contact phone={c.phone} name={c.name} store={store.name} />
              </li>
            ))}
          </ul>

          {/* Laptops: a table */}
          <div className="hidden overflow-hidden rounded-2xl border border-border bg-card lg:block">
            <table className="w-full text-left text-[15px]">
              <thead className="border-b border-border text-sm text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Name</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Phone</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Paid orders</th>
                  <th scope="col" className="px-5 py-3 text-right font-semibold">Total spent</th>
                  <th scope="col" className="px-5 py-3 font-semibold">Last order</th>
                  <th scope="col" className="px-5 py-3"><span className="sr-only">Contact</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {list.map((c) => (
                  <tr key={c.id}>
                    <td className="max-w-56 truncate px-5 py-3 font-semibold">{c.name ?? "—"}</td>
                    <td className="tabular px-5 py-3 whitespace-nowrap text-muted-foreground">{displayPhone(c.phone) || c.email}</td>
                    <td className="tabular px-5 py-3 text-right">{c.paidCount}</td>
                    <td className="tabular px-5 py-3 text-right font-mono font-semibold">{formatNaira(c.spent)}</td>
                    <td className="px-5 py-3 whitespace-nowrap text-muted-foreground">{c.last ? day(c.last) : "Signed up for news"}</td>
                    <td className="px-5 py-2 text-right">
                      <Contact phone={c.phone} name={c.name} store={store.name} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}

function Contact({ phone, name, store }: { phone: string | null; name: string | null; store: string }) {
  if (!phone) return null;
  const wa = whatsappLink(phone, `Hi${name ? ` ${name.split(" ")[0]}` : ""}, it's ${store}.`);
  return (
    <span className="flex shrink-0 gap-1">
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${name ?? displayPhone(phone)}`} className="grid size-10 place-items-center rounded-full text-[#1FA855] transition-colors hover:bg-muted">
          <MessageCircle className="size-5" aria-hidden />
        </a>
      )}
      <a href={`tel:${phone}`} aria-label={`Call ${name ?? displayPhone(phone)}`} className="hidden size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted lg:grid">
        <Phone className="size-5" aria-hidden />
      </a>
    </span>
  );
}
