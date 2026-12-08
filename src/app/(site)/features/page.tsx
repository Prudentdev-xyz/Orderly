import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { SITE_URL, jsonLd } from "@/lib/seo";
import { Reveal } from "@/components/site/reveal";
import { FEATURES } from "@/components/site/features-list";

export const metadata: Metadata = {
  title: "Features: store page, order links, verified payment, POS",
  description:
    "Everything Orderly does for social sellers: a store page, order links for WhatsApp, payments verified by Paystack, selling in person, stock, customers and sales.",
  alternates: { canonical: "/features" },
  openGraph: { title: "Orderly features", url: "/features" },
};

const DETAIL: Record<string, { title: string; body: string; points: string[] }> = {
  store: {
    title: "A store page buyers can browse",
    body: "Put one link in your Instagram bio and WhatsApp status. Buyers see your products, pick sizes and check out.",
    points: ["10 colour themes", "Categories as tabs, and search", "Works on any phone, found on Google", "Your logo, cover photo and contact"],
  },
  "order-links": {
    title: "Order links for the chat",
    body: "When a buyer asks in the DMs, pick the items, add delivery, and send one link. The message is typed for you.",
    points: ["Prices come from your products", "Send on WhatsApp in one tap", "Polite payment reminders", "Share any single product too"],
  },
  verified: {
    title: "Payment you can trust",
    body: "Buyers pay through Paystack. The order turns Paid only when Paystack confirms the right amount, and only once.",
    points: ["Card, bank transfer or USSD", "Money goes straight to your bank", "Fake screenshots can't mark Paid", "Receipt to print or save as PDF"],
  },
  "in-person": {
    title: "Sell in person",
    body: "At a pop-up, a fair or in your hostel. Record a cash sale, or show a QR code the buyer scans to pay on their phone.",
    points: ["Cash recorded in one tap", "Scan to pay with Paystack", "No phone number needed for walk-ins", "Stock updates either way"],
  },
  stock: {
    title: "Stock that counts itself",
    body: "Every sale takes stock off. While a buyer pays, the items are held. If they don't pay in 24 hours, the items go back on sale.",
    points: ["Options like sizes, each with its own stock", "Two buyers can't take the last one", "Low-stock and sold-out labels", "Cancelled orders put stock back"],
  },
  customers: {
    title: "Customers and sales",
    body: "Your customer list builds itself from orders. See what you sold today and this week, and which products sell best.",
    points: ["Paid orders and total spent per customer", "WhatsApp any customer in one tap", "7-day sales chart", "Online versus in-person sales"],
  },
};

export default function FeaturesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Orderly", item: SITE_URL },
            { "@type": "ListItem", position: 2, name: "Features", item: `${SITE_URL}/features` },
          ],
        })}
      />
      <section className="border-b border-ink/8 py-16 md:py-24">
        <Reveal className="mx-auto max-w-6xl px-5 md:px-8">
          <p data-reveal className="text-sm font-semibold text-deep-sea">Features</p>
          <h1 data-reveal className="mt-3 max-w-3xl text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] text-ink text-balance md:text-6xl">
            Everything a social seller needs, on one phone.
          </h1>
          <ul data-reveal className="mt-8 flex flex-wrap gap-2">
            {FEATURES.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-deep-sea/40">
                  <Icon className="size-4 text-deep-sea" aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {FEATURES.map(({ href, icon: Icon }, i) => {
        const id = href.split("#")[1];
        const d = DETAIL[id];
        return (
          <section key={id} id={id} aria-labelledby={`${id}-t`} className={`scroll-mt-20 py-16 md:py-24 ${i % 2 ? "bg-white" : ""}`}>
            <Reveal className="mx-auto grid max-w-6xl gap-8 px-5 md:grid-cols-2 md:items-center md:gap-16 md:px-8">
              <div className={i % 2 ? "md:order-2" : ""}>
                <span data-reveal className="grid size-14 place-items-center rounded-2xl bg-ink text-signal">
                  <Icon className="size-7" aria-hidden />
                </span>
                <h2 id={`${id}-t`} data-reveal className="mt-6 text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink md:text-[44px]">
                  {d.title}
                </h2>
                <p data-reveal className="mt-4 text-lg leading-relaxed text-ink/70">{d.body}</p>
              </div>
              <ul className={`grid gap-3 sm:grid-cols-2 ${i % 2 ? "md:order-1" : ""}`}>
                {d.points.map((p) => (
                  <li key={p} data-reveal className="flex gap-3 rounded-2xl border border-ink/8 bg-paper p-5 font-semibold text-ink">
                    <Check className="mt-0.5 size-5 shrink-0 text-deep-sea" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </Reveal>
          </section>
        );
      })}

      <section className="bg-ink py-16 text-center text-paper md:py-20">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-5">
          <h2 data-reveal className="text-[30px] leading-tight font-semibold tracking-[-0.025em] md:text-5xl">Try it with your own products.</h2>
          <Link data-reveal href="/login" className="group inline-flex h-13 items-center gap-2 rounded-xl bg-signal px-8 font-semibold text-ink transition-colors hover:bg-[#33d2ff]">
            Open my shop, free
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
