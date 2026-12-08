import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Banknote, Boxes, Check, ChartColumn, Clock, Link2, Lock, QrCode, ShieldCheck, Store, Users, X } from "lucide-react";
import { SITE_URL, jsonLd } from "@/lib/seo";
import { Swoosh } from "@/components/brand/swoosh";
import { Hero } from "@/components/site/hero";
import { Marquee } from "@/components/site/marquee";
import { HowItWorks } from "@/components/site/how-it-works";
import { CountUp, Reveal } from "@/components/site/reveal";
import { Faq, HOME_FAQ, faqJsonLd } from "@/components/site/faq";

export const metadata: Metadata = {
  title: { absolute: "Orderly: sell on WhatsApp and Instagram, get paid safely" },
  description:
    "Orderly gives Nigerian social sellers a store page, order links buyers pay in the chat, payments verified by Paystack, stock that keeps itself, and in-person sales. Free to start.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Orderly: turn chats into paid orders",
    description: "Order links, verified payments and stock that keeps itself, for sellers on WhatsApp and Instagram.",
    url: "/",
  },
};

const ld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#org`,
      name: "Orderly",
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      areaServed: "NG",
    },
    { "@type": "WebSite", name: "Orderly", url: SITE_URL, publisher: { "@id": `${SITE_URL}/#org` }, inLanguage: "en-NG" },
    {
      "@type": "SoftwareApplication",
      name: "Orderly",
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web, Android, iOS",
      url: SITE_URL,
      description: "Store page, order links, verified payments, stock and in-person sales for social sellers.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "NGN", description: "Free to start. 1.5% per paid order." },
    },
  ],
};

const card = "rounded-3xl border border-ink/8 bg-white p-6 md:p-8";

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqJsonLd(HOME_FAQ))} />

      <Hero />
      <Marquee />

      {/* The problem */}
      <section aria-labelledby="problem" className="relative overflow-hidden bg-ink py-20 text-paper md:py-28">
        <Reveal className="relative mx-auto max-w-6xl px-5 md:px-8">
          <p data-reveal className="text-sm font-semibold text-signal">The problem</p>
          <h2 id="problem" data-reveal className="mt-3 max-w-3xl text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance md:text-5xl">
            Selling in the chat works. Getting paid in the chat is a gamble.
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              { title: "Screenshots can be faked", body: "A transfer screenshot isn't money. Sellers send goods and find nothing in the bank." },
              { title: "Orders get lost in DMs", body: "Who paid, who's still thinking, who needs delivery? It's all buried in old messages." },
              { title: "Stock is a guess", body: "Two buyers want the last pair. You find out after you've promised both." },
            ].map((p) => (
              <div key={p.title} data-reveal className="flex min-h-64 flex-col rounded-3xl border border-paper/10 bg-graphite p-7 md:min-h-72 md:p-9">
                <span className="grid size-12 place-items-center rounded-2xl bg-[#f87171]/12">
                  <X className="size-6 text-[#f87171]" aria-hidden />
                </span>
                <h3 className="mt-8 text-2xl font-semibold tracking-[-0.015em] md:text-[26px]">{p.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-paper/70">{p.body}</p>
              </div>
            ))}
          </div>
          <p data-reveal className="mt-10 flex items-center gap-3 text-lg font-semibold text-sky md:text-xl">
            <Check className="size-6 shrink-0 text-signal" aria-hidden />
            Orderly fixes all three, without asking you or your buyers to leave the chat.
          </p>
        </Reveal>
      </section>

      {/* How it works */}
      <section id="how" aria-labelledby="how-title" className="scroll-mt-20 py-20 md:py-28">
        <div className="mx-auto max-w-6xl px-5 md:px-8">
          <Reveal className="mb-14 max-w-2xl md:mx-auto md:text-center">
            <p data-reveal className="text-sm font-semibold text-deep-sea">How it works</p>
            <h2 id="how-title" data-reveal className="mt-3 text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink text-balance md:text-5xl">
              Three steps from &ldquo;is it available?&rdquo; to Paid.
            </h2>
          </Reveal>
          <HowItWorks />
        </div>
      </section>

      {/* Features bento */}
      <section aria-labelledby="features" className="bg-white py-20 md:py-28">
        <Reveal className="mx-auto max-w-6xl px-5 md:px-8">
          <div className="mb-12 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p data-reveal className="text-sm font-semibold text-deep-sea">Everything in one phone</p>
              <h2 id="features" data-reveal className="mt-3 text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink text-balance md:text-5xl">
                A full shop, without the laptop.
              </h2>
            </div>
            <Link data-reveal href="/features" className="group inline-flex items-center gap-1.5 font-semibold text-deep-sea">
              See all features
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-6">
            <article data-reveal className={`${card} bg-mist/50 md:col-span-4`}>
              <ShieldCheck className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Paid means paid</h3>
              <p className="mt-2 max-w-md leading-relaxed text-ink/70">
                Every order link goes through Paystack. Orderly checks the amount and marks the order Paid once, only when the money is confirmed.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1.5 text-sm font-semibold text-[#78350f]">
                  <Clock className="size-4" aria-hidden /> Waiting for payment
                </span>
                <ArrowRight className="size-5 self-center text-ink/30" aria-hidden />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcfce7] px-3 py-1.5 text-sm font-semibold text-[#14532d]">
                  <BadgeCheck className="size-4" aria-hidden /> Paid · confirmed by Paystack
                </span>
              </div>
            </article>
            <article data-reveal className={`${card} md:col-span-2`}>
              <Store className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Your store page</h3>
              <p className="mt-2 leading-relaxed text-ink/70">One link for your bio and status. 10 colour themes, found on Google.</p>
            </article>
            <article data-reveal className={`${card} md:col-span-2`}>
              <Link2 className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Order links</h3>
              <p className="mt-2 leading-relaxed text-ink/70">Make an order in seconds and send it on WhatsApp with the message typed for you.</p>
            </article>
            <article data-reveal className={`${card} md:col-span-2`}>
              <QrCode className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Sell in person</h3>
              <p className="mt-2 leading-relaxed text-ink/70">At a pop-up or in your hostel: take cash, or let the buyer scan and pay.</p>
            </article>
            <article data-reveal className={`${card} md:col-span-2`}>
              <Boxes className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Stock that counts itself</h3>
              <p className="mt-2 leading-relaxed text-ink/70">Items are held while a buyer pays and go back on sale if they don&apos;t.</p>
            </article>
            <article data-reveal className={`${card} md:col-span-3`}>
              <Users className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Customers, kept for you</h3>
              <p className="mt-2 leading-relaxed text-ink/70">Everyone who orders lands in your customer list, with what they&apos;ve spent and a WhatsApp button.</p>
            </article>
            <article data-reveal className={`${card} md:col-span-3`}>
              <ChartColumn className="size-7 text-deep-sea" aria-hidden />
              <h3 className="mt-4 text-2xl font-semibold tracking-[-0.015em] text-ink">Know what sells</h3>
              <p className="mt-2 leading-relaxed text-ink/70">Today, this week, your top products, and how much came from the chat versus in person.</p>
            </article>
          </div>
        </Reveal>
      </section>

      {/* Numbers we can stand behind */}
      <section aria-label="Orderly in numbers" className="border-y border-ink/8 py-14">
        <Reveal className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-5 md:grid-cols-4 md:px-8">
          {[
            { n: 0, prefix: "₦", label: "to open your shop" },
            { n: 24, suffix: "h", label: "items held for a buyer" },
            { n: 3, label: "ways to pay: card, transfer, USSD" },
            { n: 1, label: "link for your whole store" },
          ].map((s) => (
            <div key={s.label} data-reveal>
              <CountUp to={s.n} prefix={s.prefix} suffix={s.suffix} className="font-mono text-4xl font-semibold tracking-tight text-ink md:text-5xl" />
              <p className="mt-2 text-ink/60">{s.label}</p>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Who it's for */}
      <section aria-labelledby="who" className="py-20 md:py-28">
        <Reveal className="mx-auto max-w-6xl px-5 md:px-8">
          <p data-reveal className="text-sm font-semibold text-deep-sea">Who it&apos;s for</p>
          <h2 id="who" data-reveal className="mt-3 max-w-2xl text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink text-balance md:text-5xl">
            Made for people who sell from their phone.
          </h2>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Fashion and sneakers", d: "Sizes and colours as options, each with its own stock." },
              { t: "Beauty and hair", d: "Low-stock warnings, and buyers can leave their number to hear about new stock." },
              { t: "Food and small chops", d: "Take orders in the chat, get paid before you cook." },
              { t: "Gadgets and accessories", d: "Higher prices, so proof of payment matters even more." },
            ].map((w) => (
              <li key={w.t} data-reveal className="rounded-2xl border border-ink/8 bg-white p-5 transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-deep-sea/30">
                <h3 className="font-semibold text-ink">{w.t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink/65">{w.d}</p>
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      {/* For buyers */}
      <section aria-labelledby="buyers" className="bg-mist/50 py-20 md:py-28">
        <Reveal className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:grid-cols-2 md:px-8">
          <div>
            <p data-reveal className="text-sm font-semibold text-deep-sea">For your buyers</p>
            <h2 id="buyers" data-reveal className="mt-3 text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink text-balance md:text-5xl">
              Buyers trust a page that looks official.
            </h2>
            <ul className="mt-8 flex flex-col gap-4">
              {[
                "Your name and logo on a clean, secure order page",
                "Card, bank transfer or USSD, through Paystack",
                "A receipt they can print or save as PDF",
                "No app to download, no account to make",
              ].map((x) => (
                <li key={x} data-reveal className="flex gap-3 text-lg text-ink/80">
                  <Check className="mt-1 size-5 shrink-0 text-deep-sea" aria-hidden />
                  {x}
                </li>
              ))}
            </ul>
          </div>
          <div data-reveal className="mx-auto w-full max-w-sm rounded-3xl border border-ink/8 bg-white p-6 shadow-[0_30px_60px_-30px_rgba(5,19,28,0.35)]">
            <p className="text-xs font-semibold text-ink/50">Receipt</p>
            <p className="font-mono text-3xl font-semibold text-ink">#1004</p>
            <div className="mt-4 flex flex-col gap-2 border-y border-ink/8 py-4 text-[15px]">
              <div className="flex justify-between"><span className="text-ink/70">White AF1 · 43</span><span className="font-mono">₦16,500</span></div>
              <div className="flex justify-between"><span className="text-ink/70">Delivery</span><span className="font-mono">₦1,500</span></div>
              <div className="flex justify-between font-semibold"><span>Total</span><span className="font-mono">₦18,000</span></div>
            </div>
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#dcfce7] px-3 py-2.5 font-semibold text-[#14532d]">
              <BadgeCheck className="size-5" aria-hidden /> Paid · confirmed by Paystack
            </p>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink/50">
              <Lock className="size-3.5" aria-hidden /> Secured by Paystack
            </p>
          </div>
        </Reveal>
      </section>

      {/* Pricing teaser */}
      <section aria-labelledby="price" className="py-20 md:py-28">
        <Reveal className="mx-auto max-w-6xl px-5 md:px-8">
          <div data-reveal className="grid gap-8 rounded-[32px] border border-ink/8 bg-white p-8 md:grid-cols-[1.2fr_1fr] md:items-center md:p-12">
            <div>
              <p className="text-sm font-semibold text-deep-sea">Pricing</p>
              <h2 id="price" className="mt-3 text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink md:text-5xl">
                Free to start. You pay only when you get paid.
              </h2>
              <p className="mt-4 text-lg text-ink/70">No monthly fee. 1.5% of each order paid through Orderly. Cash sales are free.</p>
            </div>
            <div className="flex flex-col gap-3 rounded-3xl bg-ink p-6 text-paper">
              <p className="font-mono text-5xl font-semibold">1.5%</p>
              <p className="text-sky">per paid order</p>
              <ul className="mt-2 flex flex-col gap-2 text-[15px]">
                {["Store page and order links", "Verified payments", "Stock, customers and sales", "Sell in person: cash is free"].map((x) => (
                  <li key={x} className="flex gap-2">
                    <Banknote className="mt-0.5 size-4 shrink-0 text-signal" aria-hidden />
                    {x}
                  </li>
                ))}
              </ul>
              <Link href="/pricing" className="mt-3 inline-flex h-11 items-center justify-center rounded-xl bg-signal font-semibold text-ink transition-colors hover:bg-[#33d2ff]">
                See pricing
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section aria-labelledby="faq" className="pb-20 md:pb-28">
        <Reveal className="mx-auto max-w-3xl px-5 md:px-8">
          <h2 id="faq" data-reveal className="mb-8 text-center text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-ink md:text-5xl">
            Questions sellers ask
          </h2>
          <div data-reveal>
            <Faq items={HOME_FAQ} />
          </div>
        </Reveal>
      </section>

      {/* Final call */}
      <section aria-labelledby="start" className="relative overflow-hidden bg-deep-sea py-20 text-paper md:py-28">
        <div className="absolute inset-x-0 bottom-0 h-1/2 opacity-70">
          <Swoosh tone="dark" />
        </div>
        <Reveal className="relative mx-auto flex max-w-3xl flex-col items-center gap-6 px-5 text-center md:px-8">
          <h2 id="start" data-reveal className="text-[34px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance md:text-6xl">
            Your next order is already in your DMs.
          </h2>
          <p data-reveal className="max-w-xl text-lg text-sky">Open your shop in a few minutes. Add a product, share your link, get paid.</p>
          <Link
            data-reveal
            href="/login"
            className="group inline-flex h-13 items-center gap-2 rounded-xl bg-signal px-8 text-base font-semibold text-ink transition-[transform,background-color] hover:bg-[#33d2ff] active:scale-[0.97]"
          >
            Open my shop, free
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
