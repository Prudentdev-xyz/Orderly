import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Check, ChevronRight } from "lucide-react";
import { cn } from "cn";
import { requireSeller } from "@/lib/auth";
import { CopyLink } from "@/components/copy-link";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const { supabase, seller, store } = await requireSeller();
  const [{ count: products }, h] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", store.id),
    headers(),
  ]);
  const host = h.get("host") ?? "orderly-ecru.vercel.app";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const storeUrl = `${proto}://${host}/s/${store.slug}`;
  const firstName = seller.name.split(" ")[0];

  const steps = [
    {
      done: (products ?? 0) > 0,
      title: "Add your products",
      detail:
        (products ?? 0) > 0
          ? `${products} added. Add more any time.`
          : "Name, price, photo and stock.",
      href: products ? "/app/products" : "/app/products/new",
    },
    {
      done: Boolean(store.logo_path && store.cover_path),
      title: "Add your logo and cover photo",
      detail: "Then pick a colour theme.",
      href: "/app/store",
    },
    {
      done: store.published,
      title: "Publish your store",
      detail: "Your link works for buyers once it's on.",
      href: "/app/store",
    },
  ];
  const left = steps.filter((s) => !s.done).length;

  return (
    <>
      <PageHeader eyebrow={`Hi, ${firstName}`} title={store.name} />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-10">
      <section className="rounded-3xl bg-ink p-5 text-paper md:p-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-sky">Your store link</p>
          <span
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold",
              store.published ? "bg-aqua text-ink" : "bg-[#fbbf24]/15 text-[#fbbf24]",
            )}
          >
            {store.published ? "Live" : "Not live yet"}
          </span>
        </div>
        <p className="mt-2 mb-5 text-lg font-semibold break-all">
          {host}/s/{store.slug}
        </p>
        <CopyLink url={storeUrl} title={store.name} />
      </section>

      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-xl leading-7 font-semibold tracking-[-0.01em]">Get your store ready</h2>
          <span className="tabular text-sm text-muted-foreground">
            {left === 0 ? "All done" : `${3 - left} of 3`}
          </span>
        </div>
        <ol className="flex flex-col gap-3">
          {steps.map((s) => (
            <li key={s.title}>
              <Link
                href={s.href}
                className="flex min-h-18 items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-ink/20 active:bg-muted"
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-full border-2",
                    s.done ? "border-paid bg-paid text-white" : "border-border",
                  )}
                >
                  {s.done && <Check className="size-4" strokeWidth={3} aria-label="Done" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn("font-semibold", s.done && "text-muted-foreground line-through")}>
                    {s.title}
                  </span>
                  <span className="text-sm text-muted-foreground">{s.detail}</span>
                </span>
                <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>
      </section>
      </div>
    </>
  );
}
