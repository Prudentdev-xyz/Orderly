import type { Metadata } from "next";
import Link from "next/link";
import { ChartColumn, ChevronRight, LogOut, Settings, Store, Users } from "lucide-react";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "More" };

const LINKS = [
  { href: "/app/customers", label: "Customers", detail: "Who buys from you and what they've spent", icon: Users },
  { href: "/app/sales", label: "Sales", detail: "Today, this week, top products", icon: ChartColumn },
  { href: "/app/store", label: "Store", detail: "Logo, theme, delivery fee, publish", icon: Store },
  { href: "/app/settings", label: "Settings", detail: "Your details and payout account", icon: Settings },
];

// Phones only reach this from the bottom menu; tablets and laptops have
// these in the sidebar.
export default function MorePage() {
  return (
    <>
      <PageHeader title="More" />
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {LINKS.map(({ href, label, detail, icon: Icon }) => (
          <li key={href}>
            <Link href={href} className="flex min-h-18 items-center gap-4 p-4 transition-colors active:bg-muted">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mist text-deep-sea">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{label}</span>
                <span className="block text-sm text-muted-foreground">{detail}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
      <form action="/auth/signout" method="post" className="mt-6">
        <button type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-card font-semibold text-muted-foreground transition-colors hover:bg-muted">
          <LogOut className="size-5" aria-hidden />
          Sign out
        </button>
      </form>
    </>
  );
}
