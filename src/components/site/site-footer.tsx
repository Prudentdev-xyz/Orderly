import Link from "next/link";
import { OrderlyLogo } from "@/components/brand/orderly-logo";
import { Swoosh } from "@/components/brand/swoosh";
import { FEATURES } from "./features-list";

const GROUPS = [
  { title: "Product", links: [...FEATURES.map((f) => ({ href: f.href, label: f.label })), { href: "/pricing", label: "Pricing" }] },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About Orderly" },
      { href: "/about#values", label: "What we believe" },
    ],
  },
  {
    title: "Get started",
    links: [
      { href: "/login", label: "Open my shop" },
      { href: "/login", label: "Sign in" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="absolute inset-x-0 bottom-0 h-40 opacity-60 md:h-56">
        <Swoosh tone="dark" />
      </div>
      <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pt-16 pb-48 md:grid-cols-[1.4fr_repeat(3,1fr)] md:px-8 md:pb-56">
        <div className="flex flex-col gap-4">
          <OrderlyLogo size={30} variant="color-dark" />
          <p className="max-w-xs text-[15px] leading-relaxed text-sky">
            Take the order in the chat, get paid safely, and let stock keep itself.
          </p>
          <p className="text-sm text-paper/60">Payments are processed by Paystack.</p>
        </div>
        {GROUPS.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <h2 className="mb-3 text-sm font-semibold text-paper/60">{g.title}</h2>
            <ul className="flex flex-col gap-2">
              {g.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-[15px] text-paper/90 transition-colors hover:text-signal">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="relative mx-auto max-w-6xl px-5 pb-8 text-sm text-paper/60 md:px-8">© {2026} Orderly. Made in Nigeria for social sellers.</p>
    </footer>
  );
}
