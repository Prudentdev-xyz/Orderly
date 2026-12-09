"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Swoosh } from "@/components/brand/swoosh";
import { PhoneDemo } from "./phone-demo";

const PLATFORMS = ["WhatsApp", "Instagram", "TikTok"];
const EASE = [0.23, 1, 0.32, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setI((n) => (n + 1) % PLATFORMS.length), 2400);
    return () => clearInterval(id);
  }, [reduce]);


  return (
    <section className="relative overflow-hidden bg-paper">
      <div className="absolute inset-x-0 bottom-0 h-[38%] lg:h-[55%]">
        <Swoosh tone="light" />
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pt-10 pb-16 md:px-8 md:pt-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:pt-20 lg:pb-24">
        <div className="flex flex-col items-start gap-6">

          <h1 style={{ animationDelay: "0.08s" }} className="animate-rise text-[40px] leading-[1.05] font-semibold tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[64px]">
            Sell on{" "}
            <span className="whitespace-nowrap">
            <span className="relative isolate inline-grid align-bottom">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={PLATFORMS[i]}
                  initial={reduce ? false : { y: "100%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={reduce ? { opacity: 0 } : { y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="col-start-1 row-start-1 text-deep-sea"
                >
                  {PLATFORMS[i]}
                </motion.span>
              </AnimatePresence>
              <span className="absolute inset-x-0 bottom-1 -z-10 h-3 rounded-full bg-signal/40 md:bottom-2 md:h-4" aria-hidden />
            </span>
            .
            </span>
            <span className="block">Run it all from one app.</span>
          </h1>

          <p style={{ animationDelay: "0.16s" }} className="animate-rise max-w-xl text-lg leading-relaxed text-ink/70 md:text-xl">
            Orderly is the business-in-one app for people who sell in chats, on social media and online. Share one order link and your buyer pays by card, transfer or USSD, with no account to make. The order shows Paid only when Paystack confirms it, and the money goes to your own bank account. No more fake transfer screenshots.
          </p>

          <div style={{ animationDelay: "0.24s" }} className="animate-rise flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/login"
              className="group inline-flex h-13 items-center justify-center gap-2 rounded-xl bg-signal px-7 text-base font-semibold text-ink transition-[transform,background-color] hover:bg-[#33d2ff] active:scale-[0.97]"
            >
              Open my shop, free
              <ArrowRight className="size-5 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <Link href="#how" className="inline-flex h-13 items-center justify-center rounded-xl border border-ink/12 bg-white px-7 text-base font-semibold text-ink transition-colors hover:border-ink/25">
              See how it works
            </Link>
          </div>

          <ul style={{ animationDelay: "0.32s" }} className="animate-rise flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink/60">
            <li>Free to start</li>
            <li>1.5% per paid order</li>
            <li>Payments by Paystack</li>
          </ul>
        </div>

        <div style={{ animationDelay: "0.2s" }} className="animate-rise">
          <PhoneDemo />
        </div>
      </div>
    </section>
  );
}
