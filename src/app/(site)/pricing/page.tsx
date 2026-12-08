import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { jsonLd } from "@/lib/seo";
import { Reveal } from "@/components/site/reveal";
import { Faq, faqJsonLd, type QA } from "@/components/site/faq";

export const metadata: Metadata = {
  title: "Pricing: free to start, 1.5% per paid order",
  description: "Orderly is free to open. You pay 1.5% only on orders paid through Orderly. No monthly fee, no setup fee, and cash sales are free.",
  alternates: { canonical: "/pricing" },
  openGraph: { title: "Orderly pricing", url: "/pricing" },
};

const FAQ: QA[] = [
  { q: "Is there a monthly fee?", a: "No. Opening your shop, adding products and sharing your store page are free." },
  {
    q: "What does the 1.5% cover?",
    a: "Orderly's part of each order paid through an order link, your store page or scan-to-pay. It's taken automatically, so the rest goes to your bank account.",
  },
  { q: "Are there Paystack fees too?", a: "Paystack charges its own processing fee on card and transfer payments, as with any Paystack checkout." },
  { q: "What about cash sales?", a: "Cash sales you record with Sell in person are free. No money moves through Orderly, so there's nothing to charge." },
  { q: "Is it live yet?", a: "Orderly is in test mode while we pilot it. Test payments use Paystack test cards and no real money moves." },
];

const INCLUDED = [
  "Store page with 10 colour themes",
  "Unlimited products, options and categories",
  "Order links and WhatsApp messages",
  "Payments verified by Paystack",
  "Sell in person: cash and scan-to-pay",
  "Stock that keeps itself",
  "Customers and sales summary",
  "Receipts to print or save as PDF",
];

export default function PricingPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd(FAQ))} />
      <section className="py-16 md:py-24">
        <Reveal className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p data-reveal className="text-sm font-semibold text-deep-sea">Pricing</p>
            <h1 data-reveal className="mt-3 text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] text-ink text-balance md:text-6xl">
              You pay only when you get paid.
            </h1>
            <p data-reveal className="mt-5 text-lg text-ink/70">One simple plan. No monthly fee, no setup fee, nothing to cancel.</p>
          </div>

          <div data-reveal className="mx-auto mt-12 grid max-w-4xl overflow-hidden rounded-[32px] border border-ink/8 bg-white md:grid-cols-2">
            <div className="flex flex-col gap-4 bg-ink p-8 text-paper md:p-10">
              <p className="font-semibold text-sky">Every seller</p>
              <p className="flex items-baseline gap-2">
                <span className="font-mono text-6xl font-semibold">₦0</span>
                <span className="text-sky">a month</span>
              </p>
              <p className="text-lg">
                + <span className="font-mono font-semibold">1.5%</span> of each paid order
              </p>
              <p className="text-sm text-paper/60">Example: a ₦18,000 order costs ₦270. Cash sales are free.</p>
              <Link href="/login" className="group mt-auto inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-signal font-semibold text-ink transition-colors hover:bg-[#33d2ff]">
                Open my shop
                <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </div>
            <ul className="flex flex-col gap-3 p-8 md:p-10">
              <li className="mb-1 font-semibold text-ink">Everything included</li>
              {INCLUDED.map((x) => (
                <li key={x} className="flex gap-3 text-ink/80">
                  <Check className="mt-0.5 size-5 shrink-0 text-deep-sea" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section aria-labelledby="pfaq" className="pb-20 md:pb-28">
        <Reveal className="mx-auto max-w-3xl px-5 md:px-8">
          <h2 id="pfaq" data-reveal className="mb-8 text-center text-[30px] font-semibold tracking-[-0.025em] text-ink md:text-4xl">
            Pricing questions
          </h2>
          <div data-reveal>
            <Faq items={FAQ} />
          </div>
        </Reveal>
      </section>
    </>
  );
}
