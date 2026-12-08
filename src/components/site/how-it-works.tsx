"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BadgeCheck, Link2, MessageCircle } from "lucide-react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = [
  {
    icon: MessageCircle,
    title: "Chat like you always do",
    body: "Buyers find you on WhatsApp, Instagram or your store page. Keep selling where they already are.",
  },
  {
    icon: Link2,
    title: "Send an order link",
    body: "Pick the items and send one link. Prices come from your products, so nobody can change them.",
  },
  {
    icon: BadgeCheck,
    title: "Get paid, for real",
    body: "The buyer pays through Paystack. The order turns Paid only when the money lands, and stock updates by itself.",
  },
];

// The line between the steps fills as you scroll, and each step lights up
// when the line reaches it.
export function HowItWorks() {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-line]",
          { scaleY: 0, scaleX: 0 },
          {
            scaleY: 1,
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top 70%", end: "bottom 60%", scrub: 0.6 },
          },
        );
        gsap.utils.toArray<HTMLElement>("[data-step]").forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0.35, y: 16 },
            { opacity: 1, y: 0, duration: 0.6, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 75%", once: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="relative">
      {/* phones: vertical line; laptops: horizontal line */}
      <div className="absolute top-6 bottom-6 left-6 w-0.5 bg-ink/10 md:hidden" aria-hidden>
        <div data-line className="h-full w-full origin-top bg-signal" />
      </div>
      <div className="absolute top-6 right-[16%] left-[16%] hidden h-0.5 bg-ink/10 md:block" aria-hidden>
        <div data-line className="h-full w-full origin-left bg-signal" />
      </div>
      <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
        {STEPS.map(({ icon: Icon, title, body }, i) => (
          <li key={title} data-step className="flex gap-5 md:flex-col md:items-center md:text-center">
            <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-signal ring-8 ring-paper">
              <Icon className="size-6" aria-hidden />
              <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-signal font-mono text-xs font-semibold text-ink">{i + 1}</span>
            </span>
            <span>
              <h3 className="text-xl font-semibold tracking-[-0.01em] text-ink">{title}</h3>
              <p className="mt-2 max-w-sm leading-relaxed text-ink/70">{body}</p>
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
