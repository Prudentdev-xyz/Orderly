"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronDown, Menu, X } from "lucide-react";
import { FEATURES } from "./features-list";
import { cn } from "cn";
import { OrderlyLogo } from "@/components/brand/orderly-logo";



const LINKS = [
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

const cta =
  "inline-flex h-11 items-center justify-center rounded-xl bg-signal px-5 text-[15px] font-semibold text-ink transition-[transform,background-color] hover:bg-[#33d2ff] active:scale-[0.97]";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menu) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        scrolled || menu ? "border-ink/8 bg-paper/90 backdrop-blur-md" : "border-transparent bg-paper",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5 md:h-[72px] md:px-8">
        <Link href="/" aria-label="Orderly home" className="shrink-0" onClick={() => setMenu(false)}>
          <OrderlyLogo size={28} />
        </Link>

        <nav aria-label="Main" className="hidden flex-1 items-center justify-center gap-1 lg:flex">
          <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls="features-menu"
              onClick={() => setOpen((o) => !o)}
              className="flex h-10 items-center gap-1 rounded-lg px-3 text-[15px] font-medium text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              Features
              <ChevronDown className={cn("size-4 transition-transform duration-200", open && "rotate-180")} aria-hidden />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  id="features-menu"
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.98 }}
                  transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
                  style={{ transformOrigin: "top center" }}
                  className="absolute top-full left-1/2 w-[560px] -translate-x-1/2 pt-2"
                >
                  <ul className="grid grid-cols-2 gap-1 rounded-2xl border border-ink/8 bg-white p-2 shadow-[0_12px_40px_-12px_rgba(5,19,28,0.18)]">
                    {FEATURES.map(({ href, label, detail, icon: Icon }) => (
                      <li key={href}>
                        <Link href={href} onClick={() => setOpen(false)} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-mist/60">
                          <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mist text-deep-sea">
                            <Icon className="size-[18px]" aria-hidden />
                          </span>
                          <span>
                            <span className="block text-[15px] font-semibold text-ink">{label}</span>
                            <span className="block text-sm text-ink/60">{detail}</span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="flex h-10 items-center rounded-lg px-3 text-[15px] font-medium text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <Link href="/login" className="hidden h-11 items-center rounded-xl px-4 text-[15px] font-semibold text-ink transition-colors hover:bg-ink/5 sm:inline-flex">
            Sign in
          </Link>
          <Link href="/login" className={cn(cta, "hidden sm:inline-flex")}>
            Open my shop
          </Link>
          <button
            type="button"
            onClick={() => setMenu((m) => !m)}
            aria-expanded={menu}
            aria-controls="mobile-menu"
            aria-label={menu ? "Close menu" : "Open menu"}
            className="grid size-11 place-items-center rounded-xl text-ink transition-colors hover:bg-ink/5 lg:hidden"
          >
            {menu ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menu && (
          <motion.nav
            id="mobile-menu"
            aria-label="Main"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "calc(100dvh - 64px)" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduce ? 0 : 0.28, ease: [0.23, 1, 0.32, 1] }}
            className="overflow-y-auto border-t border-ink/8 bg-paper lg:hidden"
          >
            <div className="mx-auto flex max-w-md flex-col gap-6 px-5 pt-5 pb-10">
              <div>
                <p className="mb-2 text-xs font-semibold tracking-wide text-ink/50 uppercase">Features</p>
                <ul className="flex flex-col">
                  {FEATURES.map(({ href, label, icon: Icon }, i) => (
                    <motion.li
                      key={href}
                      initial={reduce ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.04 * i + 0.08, duration: 0.24 }}
                    >
                      <Link href={href} onClick={() => setMenu(false)} className="flex h-12 items-center gap-3 text-[17px] font-semibold text-ink">
                        <Icon className="size-5 text-deep-sea" aria-hidden />
                        {label}
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </div>
              <ul className="flex flex-col border-t border-ink/8 pt-4">
                {LINKS.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} onClick={() => setMenu(false)} className="flex h-12 items-center text-[17px] font-semibold text-ink">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2">
                <Link href="/login" onClick={() => setMenu(false)} className={cn(cta, "h-12 w-full text-base")}>
                  Open my shop
                </Link>
                <Link href="/login" onClick={() => setMenu(false)} className="flex h-12 items-center justify-center rounded-xl border border-ink/12 font-semibold text-ink">
                  Sign in
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
