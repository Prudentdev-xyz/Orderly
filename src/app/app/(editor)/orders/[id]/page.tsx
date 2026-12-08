import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import { AlertTriangle, ExternalLink } from "lucide-react";
import { AutoRefresh } from "@/components/auto-refresh";
import { requireSeller } from "@/lib/auth";
import { expireOrders, getSellerOrder, orderLink } from "@/lib/orders";
import { displayPhone, formatNaira } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { EditorHeader } from "@/components/editor-header";
import { OrderBadge } from "@/components/order-badge";
import { OrderActions } from "./order-actions";

export const metadata: Metadata = { title: "Order" };

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Africa/Lagos" }).format(new Date(iso));

const SOURCE = { link: "Made by you for a chat", store: "From your store page", pos: "In person" } as const;

export default async function OrderPage({ params, searchParams }: PageProps<"/app/orders/[id]">) {
  const [{ userId }, { id }, sp] = await Promise.all([requireSeller(), params, searchParams]);
  await expireOrders(userId);
  const order = await getSellerOrder(userId, id);
  if (!order) notFound();

  const { data: flagged } = await createAdminClient()
    .from("payments")
    .select("reference, amount_kobo")
    .eq("order_id", order.id)
    .eq("state", "flagged");

  const link = orderLink(order.token);
  // In-person Paystack sale: the buyer scans this with their phone and pays.
  const qr =
    order.source === "pos" && order.state === "unpaid"
      ? await QRCode.toString(link, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#05131c", light: "#ffffff" } })
      : null;
  const timeline = [
    { label: "Order made", at: order.createdAt, note: SOURCE[order.source] },
    order.paidAt && { label: "Paid", at: order.paidAt, note: order.paidWith === "cash" ? "Cash, recorded by you" : "Confirmed by Paystack" },
    order.shippedAt && { label: "Sent", at: order.shippedAt },
    order.completedAt && order.paidWith !== "cash" && { label: "Delivered", at: order.completedAt },
    order.cancelledAt && { label: "Cancelled", at: order.cancelledAt, note: "Items went back on sale" },
    order.state === "expired" && order.expiresAt && { label: "Expired", at: order.expiresAt, note: "Not paid in 24 hours. Items went back on sale" },
    order.state === "unpaid" && order.expiresAt && { label: "Expires if unpaid", at: order.expiresAt, future: true },
  ].filter(Boolean) as { label: string; at: string; note?: string; future?: boolean }[];

  return (
    <>
      <EditorHeader title={`Order #${order.number}`} back="/app/orders" action={<OrderBadge state={order.state} className="mr-2 md:mr-0" />} />
      <div className="flex flex-col gap-6 px-5 py-6 md:grid md:grid-cols-[minmax(0,1fr)_360px] md:items-start md:gap-8 md:px-0 md:pt-8">
        <div className="flex flex-col gap-6">
          {order.state === "unpaid" && <AutoRefresh />}
          {sp.sold === "1" && (
            <p role="status" className="rounded-2xl bg-paid/12 px-4 py-3 font-semibold text-paid">
              Sale recorded: {formatNaira(order.totalKobo)} in cash. Stock is updated.
            </p>
          )}
          {qr && (
            <section aria-labelledby="scan" className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-5 text-center">
              <h2 id="scan" className="text-lg font-semibold">
                Buyer scans to pay {formatNaira(order.totalKobo)}
              </h2>
              <div className="size-56 rounded-xl bg-white p-2 md:size-64 [&>svg]:size-full" role="img" aria-label="QR code for the payment page" dangerouslySetInnerHTML={{ __html: qr }} />
              <p className="max-w-xs text-sm text-muted-foreground">
                They open their phone camera, scan, and pay by card, transfer or USSD. This page turns Paid by itself when Paystack confirms it.
              </p>
            </section>
          )}
          {sp.new === "1" && order.state === "unpaid" && (
            <p role="status" className="rounded-2xl bg-mist px-4 py-3 font-semibold text-deep-sea">
              Order made. Send the payment link to {order.buyerName}.
            </p>
          )}
          {(flagged?.length ?? 0) > 0 && (
            <div role="alert" className="flex gap-3 rounded-2xl border border-danger/30 bg-danger/8 p-4 text-sm">
              <AlertTriangle className="size-5 shrink-0 text-danger" aria-hidden />
              <p>
                A payment for this order didn&apos;t match and was held back ({flagged!.map((f) => f.reference).join(", ")}). Check it in your Paystack
                dashboard before sending anything.
              </p>
            </div>
          )}

          <section aria-labelledby="items" className="rounded-2xl border border-border bg-card p-4 md:p-5">
            <h2 id="items" className="mb-2 font-semibold">
              Items
            </h2>
            <ul className="divide-y divide-border">
              {order.items.map((i, n) => (
                <li key={n} className="flex items-start justify-between gap-4 py-3">
                  <span className="min-w-0">
                    <span className="block font-semibold">{i.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {i.label ? `${i.label} · ` : ""}
                      {i.quantity} × {formatNaira(i.unitPriceKobo)}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-mono">{formatNaira(i.quantity * i.unitPriceKobo)}</span>
                </li>
              ))}
            </ul>
            <dl className="flex flex-col gap-1.5 border-t border-border pt-3 text-[15px]">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Items</dt>
                <dd className="tabular font-mono">{formatNaira(order.subtotalKobo)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Delivery</dt>
                <dd className="tabular font-mono">{formatNaira(order.deliveryFeeKobo)}</dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="font-semibold">Total</dt>
                <dd className="tabular font-mono text-xl font-semibold">{formatNaira(order.totalKobo)}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="history" className="rounded-2xl border border-border bg-card p-4 md:p-5">
            <h2 id="history" className="mb-3 font-semibold">
              History
            </h2>
            <ol className="flex flex-col">
              {timeline.map((t, n) => (
                <li key={n} className="relative flex gap-3 pb-4 last:pb-0">
                  {n < timeline.length - 1 && <span className="absolute top-3 left-[5px] h-full w-px bg-border" aria-hidden />}
                  <span className={`relative mt-1.5 size-[11px] shrink-0 rounded-full ${t.future ? "border-2 border-border bg-card" : "bg-ink"}`} aria-hidden />
                  <span>
                    <span className={`block font-semibold ${t.future ? "text-muted-foreground" : ""}`}>{t.label}</span>
                    <span className="block text-sm text-muted-foreground">
                      {when(t.at)}
                      {t.note ? ` · ${t.note}` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <aside className="flex flex-col gap-6 md:sticky md:top-24">
          <section aria-labelledby="buyer" className="rounded-2xl border border-border bg-card p-4 md:p-5">
            <h2 id="buyer" className="mb-1 font-semibold">
              {order.buyerName}
            </h2>
            {order.buyerPhone ? (
              <a href={`tel:${order.buyerPhone}`} className="text-[15px] text-link underline-offset-4 hover:underline">
                {displayPhone(order.buyerPhone)}
              </a>
            ) : (
              <p className="text-[15px] text-muted-foreground">No phone number</p>
            )}
          </section>

          <OrderActions
            id={order.id}
            state={order.state}
            source={order.source}
            link={link}
            buyerName={order.buyerName}
            buyerPhone={order.buyerPhone}
            number={order.number}
            total={formatNaira(order.totalKobo)}
            storeName={order.store.name}
          />

          <Link href={link} target="_blank" className="flex items-center justify-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground">
            See what the buyer sees
            <ExternalLink className="size-4" aria-hidden />
          </Link>
        </aside>
      </div>
    </>
  );
}
