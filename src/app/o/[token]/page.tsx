import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Ban, CheckCircle2, Clock, MessageCircle, PackageCheck, Truck } from "lucide-react";
import { cn } from "cn";
import { confirmLatestPayment, getOrderByToken, type OrderView } from "@/lib/orders";
import { displayPhone, formatNaira } from "@/lib/format";
import { getTheme, themeVars } from "@/lib/themes";
import { whatsappLink } from "@/lib/whatsapp";
import { storePath } from "@/lib/seo";
import { PoweredBy } from "@/components/brand/powered-by";
import { PayForm } from "./pay-form";
import { PrintButton, WatchPayment } from "./order-client";

// Private to the buyer who has the link: never in search, never cached.
export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function OrderPage({ params, searchParams }: PageProps<"/o/[token]">) {
  return (
    <Suspense fallback={<div className="flex-1 bg-paper" aria-busy="true" />}>
      <Order params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Order({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  const order = await getOrderByToken(token);
  if (!order) notFound();

  // Back from Paystack: check with Paystack directly in case the signed
  // notification hasn't landed yet.
  const returning = sp.paid === "1";
  if (returning && order.state === "unpaid" && (await confirmLatestPayment(order.id))) {
    redirect(`/o/${token}`); // a fresh load shows the receipt
  }

  const theme = getTheme(order.store.theme);
  const paid = order.state === "paid" || order.state === "shipped" || order.state === "completed";
  const chat = whatsappLink(order.store.whatsapp, `Hi ${order.store.name}, about my order #${order.number}`);

  return (
    <div style={themeVars(theme)} className="flex flex-1 flex-col bg-(--s-bg) text-(--s-text)">
      <header className="border-b border-(--s-text)/10 print:border-0">
        <div className="mx-auto flex h-16 max-w-4xl items-center gap-3 px-4 md:h-[72px] md:px-6">
          <Link href={storePath(order.store.slug)} className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-xl bg-(--s-card) md:size-10">
              {order.store.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
                <img src={order.store.logoUrl} alt="" className="size-full object-cover" />
              ) : (
                <span className="text-sm font-bold">{order.store.name.charAt(0).toUpperCase()}</span>
              )}
            </span>
            <span className="truncate font-semibold md:text-lg">{order.store.name}</span>
          </Link>
          {chat && (
            <a
              href={chat}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with seller on WhatsApp"
              className="ml-auto flex h-10 shrink-0 items-center gap-2 rounded-full px-3 text-[15px] font-semibold transition-colors hover:bg-(--s-text)/6 print:hidden"
            >
              <MessageCircle className="size-5" aria-hidden />
              <span className="hidden sm:inline">Chat with seller</span>
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 md:px-6 md:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2 md:mb-8">
          <div>
            <p className="text-sm font-semibold text-(--s-muted)">{paid ? "Receipt" : "Order"}</p>
            <h1 className="tabular text-[28px] leading-tight font-semibold tracking-[-0.02em] md:text-4xl">
              #{order.number}
            </h1>
          </div>
          <p className="text-sm text-(--s-muted)">For {order.buyerName}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_340px] md:items-start md:gap-8">
          <section aria-label="Items" className="rounded-2xl border border-(--s-text)/10 bg-(--s-card)/60 p-4 md:p-6">
            <ul className="divide-y divide-(--s-text)/10">
              {order.items.map((i, n) => (
                <li key={n} className="flex items-start justify-between gap-4 py-3 first:pt-0">
                  <span className="min-w-0">
                    <span className="block font-semibold">{i.name}</span>
                    <span className="text-sm text-(--s-muted)">
                      {i.label ? `${i.label} · ` : ""}
                      {i.quantity} × {formatNaira(i.unitPriceKobo)}
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-mono font-medium">{formatNaira(i.quantity * i.unitPriceKobo)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 flex flex-col gap-2 border-t border-(--s-text)/10 pt-4 text-[15px]">
              <Line label="Items" value={formatNaira(order.subtotalKobo)} />
              {order.deliveryFeeKobo ? (
                <Line label="Delivery" value={formatNaira(order.deliveryFeeKobo)} />
              ) : (
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-(--s-muted)">Delivery</dt>
                  <dd className="text-right">Agreed with seller</dd>
                </div>
              )}
              <div className="mt-1 flex items-baseline justify-between">
                <dt className="font-semibold">Total</dt>
                <dd className="tabular font-mono text-xl font-semibold">{formatNaira(order.totalKobo)}</dd>
              </div>
            </dl>
          </section>

          <aside className="flex flex-col gap-4 md:sticky md:top-6">
            <Status order={order} />
            {order.state === "unpaid" && <PayForm token={order.token} total={formatNaira(order.totalKobo)} />}
            {order.state === "unpaid" && returning && <WatchPayment />}
            {paid && <PrintButton />}
            <div className="text-sm text-(--s-muted)">
              <p className="font-semibold text-(--s-text)">{order.store.name}</p>
              {order.store.phone && <p>{displayPhone(order.store.phone)}</p>}
              {order.store.address && <p>{order.store.address}</p>}
            </div>
          </aside>
        </div>
      </main>

      <footer className="flex justify-center px-4 py-8 print:hidden">
        <PoweredBy tone={theme.dark ? "light" : "dark"} />
      </footer>
    </div>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-(--s-muted)">{label}</dt>
      <dd className="tabular font-mono">{value}</dd>
    </div>
  );
}

const when = (iso: string) =>
  new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date(iso));

function Status({ order }: { order: OrderView }) {
  const s = {
    unpaid: {
      icon: Clock,
      title: "Waiting for payment",
      body: order.expiresAt ? `Pay by ${when(order.expiresAt)} to keep these items.` : "Pay to confirm your order.",
      tone: "bg-[#FEF3C7] text-[#78350F]",
    },
    paid: {
      icon: CheckCircle2,
      title: "Paid",
      body: order.paidAt ? `Payment confirmed ${when(order.paidAt)}. The seller will send your order.` : "Payment confirmed.",
      tone: "bg-[#DCFCE7] text-[#14532D]",
    },
    shipped: {
      icon: Truck,
      title: "On its way",
      body: order.shippedAt ? `Sent ${when(order.shippedAt)}.` : "The seller has sent your order.",
      tone: "bg-[#DBEAFE] text-[#1E3A8A]",
    },
    completed: {
      icon: PackageCheck,
      title: order.paidWith === "cash" ? "Paid in cash" : "Delivered",
      body:
        order.paidWith === "cash"
          ? `Paid in person${order.paidAt ? ` on ${when(order.paidAt)}` : ""}. Thank you!`
          : order.completedAt
            ? `Delivered ${when(order.completedAt)}.`
            : "Your order was delivered.",
      tone: "bg-[#DCFCE7] text-[#14532D]",
    },
    expired: {
      icon: Ban,
      title: "Expired",
      body: "This order wasn't paid in time, so the items went back on sale. Ask the seller for a new link.",
      tone: "bg-[#F3F4F6] text-[#374151]",
    },
    cancelled: {
      icon: Ban,
      title: "Cancelled",
      body: "The seller cancelled this order.",
      tone: "bg-[#F3F4F6] text-[#374151]",
    },
  }[order.state];
  const Icon = s.icon;
  return (
    <div className={cn("flex gap-3 rounded-2xl p-4", s.tone)} role="status">
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">{s.title}</p>
        <p className="text-sm">{s.body}</p>
      </div>
    </div>
  );
}
