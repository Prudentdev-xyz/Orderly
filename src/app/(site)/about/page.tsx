import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Swoosh } from "@/components/brand/swoosh";
import { Reveal } from "@/components/site/reveal";

export const metadata: Metadata = {
  title: { absolute: "About Orderly: get paid safely when you sell in the chat" },
  description: "Orderly helps Nigerian sellers on WhatsApp and Instagram take orders in the chat and get paid safely, with payments verified by Paystack.",
  alternates: { canonical: "/about" },
  openGraph: { title: "About Orderly", url: "/about" },
};

const VALUES = [
  { t: "Verified, not claimed", d: "We only say Paid when the payment provider says Paid. Never from a screenshot, never from a browser redirect." },
  { t: "Stay in the chat", d: "Sellers already sell on WhatsApp and Instagram. We fit into that instead of asking anyone to change." },
  { t: "Simple before complete", d: "One clear action per screen, built for one phone on slow data." },
  { t: "Trust is built in steps", d: "Proof of payment first, then proof of delivery, then held funds. One step at a time, done properly." },
];

const NEXT = ["Proof of delivery", "Holding payment until the buyer receives the item", "Messages sent for you on WhatsApp"];

export default function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink py-20 text-paper md:py-28">
        <div className="absolute inset-x-0 bottom-0 h-1/2 opacity-80">
          <Swoosh tone="dark" />
        </div>
        <Reveal className="relative mx-auto max-w-6xl px-5 pb-16 md:px-8">
          <p data-reveal className="text-sm font-semibold text-signal">About Orderly</p>
          <h1 data-reveal className="mt-3 max-w-3xl text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] text-balance md:text-6xl">
            Selling in the chat should feel safe for both sides.
          </h1>
        </Reveal>
      </section>

      <section className="py-20 md:py-28">
        <Reveal className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2 md:px-8">
          <h2 data-reveal className="text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink md:text-4xl">Why we built it</h2>
          <div className="flex flex-col gap-5 text-lg leading-relaxed text-ink/75">
            <p data-reveal>
              Thousands of Nigerian students and young sellers run real businesses from Instagram and WhatsApp. The orders come in the DMs. So do the fake transfer screenshots.
            </p>
            <p data-reveal>
              Most shop tools help you run the business. Orderly starts with the part that hurts most: making sure a stranger in a chat has actually paid. Then it keeps your orders, stock and customers tidy around that.
            </p>
            <p data-reveal>Buyers get a page that looks official and a receipt they can keep. Sellers get money in their own bank account and fewer lost orders.</p>
          </div>
        </Reveal>
      </section>

      <section id="values" aria-labelledby="values-t" className="scroll-mt-20 bg-white py-20 md:py-28">
        <Reveal className="mx-auto max-w-6xl px-5 md:px-8">
          <h2 id="values-t" data-reveal className="text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink md:text-4xl">What we believe</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2">
            {VALUES.map((v, i) => (
              <li key={v.t} data-reveal className="flex gap-5 rounded-3xl border border-ink/8 bg-paper p-6">
                <span className="font-mono text-2xl font-semibold text-deep-sea">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <h3 className="text-xl font-semibold text-ink">{v.t}</h3>
                  <p className="mt-2 leading-relaxed text-ink/70">{v.d}</p>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="py-20 md:py-28">
        <Reveal className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2 md:items-center md:px-8">
          <div>
            <h2 data-reveal className="text-[30px] leading-tight font-semibold tracking-[-0.025em] text-ink md:text-4xl">Coming next</h2>
            <p data-reveal className="mt-3 text-lg text-ink/70">We&apos;re honest about what&apos;s live and what isn&apos;t. These are next on the list, not available yet:</p>
          </div>
          <ul className="flex flex-col gap-3">
            {NEXT.map((n) => (
              <li key={n} data-reveal className="rounded-2xl border border-dashed border-ink/15 px-5 py-4 font-semibold text-ink/80">
                {n}
              </li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="bg-mist/60 py-16 text-center">
        <Reveal className="mx-auto flex max-w-2xl flex-col items-center gap-5 px-5">
          <h2 data-reveal className="text-[30px] font-semibold tracking-[-0.025em] text-ink md:text-4xl">Start selling with Orderly</h2>
          <Link data-reveal href="/login" className="group inline-flex h-13 items-center gap-2 rounded-xl bg-signal px-8 font-semibold text-ink transition-colors hover:bg-[#33d2ff]">
            Open my shop, free
            <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </Reveal>
      </section>
    </>
  );
}
