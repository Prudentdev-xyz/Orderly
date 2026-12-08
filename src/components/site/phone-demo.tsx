"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { BadgeCheck, Clock, Link2, Lock } from "lucide-react";
import { OrderlyMark } from "@/components/brand/orderly-logo";

// The whole Orderly story on a loop: the buyer asks in the chat, the seller
// sends an order link, the buyer pays, it turns Paid. Pauses off screen.
const STEPS = 4;
const EASE = [0.23, 1, 0.32, 1] as const;

export function PhoneDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % STEPS), 2800);
    return () => clearInterval(id);
  }, [inView, reduce]);

  const shown = reduce ? 3 : step;
  const t = (d = 0) => ({ duration: reduce ? 0 : 0.45, ease: EASE, delay: reduce ? 0 : d });

  return (
    <div ref={ref} className="relative mx-auto w-[290px] sm:w-[310px]" aria-label="Animation: a buyer asks in WhatsApp, gets an order link, pays, and the order turns Paid" role="img">
      {/* phone */}
      <div className="relative h-[580px] overflow-hidden rounded-[44px] border-[10px] border-ink bg-[#efeae2] shadow-[0_40px_80px_-30px_rgba(5,19,28,0.45)] sm:h-[610px]">
        <div className="absolute top-2 left-1/2 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />

        <AnimatePresence mode="wait" initial={false}>
          {shown < 2 ? (
            <motion.div key="chat" className="absolute inset-0 flex flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: -30 }} transition={t()}>
              <div className="flex items-center gap-2.5 bg-[#075e54] px-4 pt-11 pb-3 text-white">
                <span className="grid size-8 place-items-center rounded-full bg-[#25d366] text-sm font-bold">T</span>
                <span>
                  <span className="block text-sm font-semibold">Tola&apos;s Kicks</span>
                  <span className="block text-[11px] text-white/70">online</span>
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-2 p-3 text-[13px]">
                <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={t(0.1)} className="max-w-[80%] self-end rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-ink shadow-sm">
                  Hi! Are the white AF1s still available in size 43?
                </motion.p>
                {shown >= 1 && (
                  <>
                    <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={t(0.05)} className="max-w-[80%] rounded-xl rounded-tl-sm bg-white px-3 py-2 text-ink shadow-sm">
                      Yes, 2 left. Here&apos;s your order, pay securely:
                    </motion.p>
                    <motion.div initial={{ opacity: 0, y: 10, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={t(0.35)} className="max-w-[85%] overflow-hidden rounded-xl rounded-tl-sm bg-white shadow-sm">
                      <div className="flex items-center gap-2 bg-mist px-3 py-2.5">
                        <OrderlyMark size={22} />
                        <span className="text-[12px] font-semibold text-deep-sea">Order #1004 · ₦18,000</span>
                      </div>
                      <p className="flex items-center gap-1.5 px-3 py-2 text-[12px] text-deep-sea">
                        <Link2 className="size-3.5" aria-hidden />
                        Tap to view and pay
                      </p>
                    </motion.div>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2 bg-[#f0f0f0] px-3 py-2.5">
                <span className="h-9 flex-1 rounded-full bg-white" />
                <span className="grid size-9 place-items-center rounded-full bg-[#075e54]" />
              </div>
            </motion.div>
          ) : (
            <motion.div key="order" className="absolute inset-0 flex flex-col bg-paper" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={t()}>
              <div className="flex items-center gap-2 border-b border-ink/8 px-4 pt-11 pb-3">
                <span className="grid size-7 place-items-center rounded-lg bg-ink text-xs font-bold text-white">T</span>
                <span className="text-sm font-semibold text-ink">Tola&apos;s Kicks</span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <p className="text-[11px] font-semibold text-ink/50">{shown === 3 ? "Receipt" : "Order"}</p>
                  <p className="font-mono text-2xl font-semibold text-ink">#1004</p>
                </div>
                <div className="rounded-xl border border-ink/8 bg-white p-3 text-[13px]">
                  <div className="flex justify-between">
                    <span className="font-semibold text-ink">White AF1 · 43</span>
                    <span className="font-mono text-ink">₦16,500</span>
                  </div>
                  <div className="mt-2 flex justify-between text-ink/60">
                    <span>Delivery</span>
                    <span className="font-mono">₦1,500</span>
                  </div>
                  <div className="mt-2 flex justify-between border-t border-ink/8 pt-2 font-semibold text-ink">
                    <span>Total</span>
                    <span className="font-mono">₦18,000</span>
                  </div>
                </div>
                <AnimatePresence mode="wait" initial={false}>
                  {shown === 2 ? (
                    <motion.div key="unpaid" exit={{ opacity: 0, scale: 0.96 }} transition={t()} className="flex flex-col gap-3">
                      <p className="flex items-center gap-2 rounded-xl bg-[#fef3c7] px-3 py-2.5 text-[13px] font-semibold text-[#78350f]">
                        <Clock className="size-4" aria-hidden />
                        Waiting for payment
                      </p>
                      <motion.span
                        animate={reduce ? undefined : { scale: [1, 0.96, 1] }}
                        transition={{ delay: 1.6, duration: 0.3 }}
                        className="flex h-11 items-center justify-center gap-2 rounded-xl bg-ink text-sm font-semibold text-white"
                      >
                        <Lock className="size-3.5" aria-hidden />
                        Pay ₦18,000
                      </motion.span>
                    </motion.div>
                  ) : (
                    <motion.div key="paid" initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", duration: reduce ? 0 : 0.5, bounce: 0.3 }} className="flex items-center gap-2.5 rounded-xl bg-[#dcfce7] px-3 py-3 text-[#14532d]">
                      <BadgeCheck className="size-5" aria-hidden />
                      <span>
                        <span className="block text-sm font-semibold">Paid</span>
                        <span className="block text-[12px]">Confirmed by Paystack</span>
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
                <p className="mt-auto flex items-center justify-center gap-1.5 text-[11px] text-ink/45">
                  <Lock className="size-3" aria-hidden />
                  Secured by Paystack · Powered by Orderly
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* seller's notification, floating beside the phone */}
      <AnimatePresence>
        {shown === 3 && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ delay: reduce ? 0 : 0.5, duration: 0.45, ease: EASE }}
            className="absolute -right-4 bottom-24 w-56 rounded-2xl border border-ink/8 bg-white p-3 shadow-[0_20px_40px_-16px_rgba(5,19,28,0.3)] sm:-right-16"
          >
            <p className="flex items-center gap-2 text-[11px] font-semibold text-ink/50">
              <OrderlyMark size={16} /> Orderly · now
            </p>
            <p className="mt-1 text-[13px] font-semibold text-ink">Paid. ₦18,000 from Femi.</p>
            <p className="text-[12px] text-ink/60">Stock updated: 1 left.</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
