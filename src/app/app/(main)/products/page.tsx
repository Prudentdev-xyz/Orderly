import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, EyeOff, ImageIcon, Plus, Tags } from "lucide-react";
import { cn } from "cn";
import { requireSeller } from "@/lib/auth";
import { formatNaira } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/brand/empty-state";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Products" };

type Row = {
  id: string;
  name: string;
  price_kobo: number;
  photos: string[];
  stock: number;
  low_stock_threshold: number;
  hidden: boolean;
  category_id: string | null;
  variants: { id: string }[];
};

export default async function ProductsPage() {
  const { supabase, store } = await requireSeller();
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, price_kobo, photos, stock, low_stock_threshold, hidden, category_id, variants(id)")
      .eq("store_id", store.id)
      .order("created_at", { ascending: false })
      .returns<Row[]>(),
    supabase.from("categories").select("id, name, position").eq("store_id", store.id).order("position"),
  ]);

  const list = products ?? [];
  const cats = categories ?? [];
  const addButton = (
    <Link
      href="/app/products/new"
      className={buttonVariants({ size: "touch", className: "shrink-0" })}
    >
      <Plus aria-hidden />
      Add
    </Link>
  );

  // Group by category in the seller's chosen order, uncategorised last.
  const groups = [
    ...cats.map((c) => ({ key: c.id, title: c.name, items: list.filter((p) => p.category_id === c.id) })),
    { key: "none", title: cats.length ? "No category" : "", items: list.filter((p) => !p.category_id || !cats.some((c) => c.id === p.category_id)) },
  ].filter((g) => g.items.length > 0);

  return (
    <>
      <PageHeader eyebrow={`${list.length} ${list.length === 1 ? "product" : "products"}`} title="Products" action={list.length ? addButton : undefined} />

      <Link
        href="/app/products/categories"
        className="mb-6 flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 transition-colors hover:border-ink/20 active:bg-muted md:max-w-md"
      >
        <Tags className="size-5 text-deep-sea" aria-hidden />
        <span className="flex-1">
          <span className="font-semibold">Categories</span>
          <span className="block text-sm text-muted-foreground">
            {cats.length ? cats.map((c) => c.name).join(", ") : "They become tabs on your store page"}
          </span>
        </span>
        <ChevronRight className="size-5 text-muted-foreground" aria-hidden />
      </Link>

      {list.length === 0 ? (
        <EmptyState
          title="No products yet"
          action={
            <Link href="/app/products/new" className={buttonVariants({ size: "touch", className: "w-full" })}>
              Add your first product
            </Link>
          }
        >
          Add a photo, a price and how many you have. Buyers see it on your store.
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-6">
          {groups.map((g) => (
            <section key={g.key}>
              {g.title && <h2 className="mb-2 text-sm font-semibold text-muted-foreground">{g.title}</h2>}
              <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card md:grid md:grid-cols-2 md:gap-3 md:divide-y-0 md:overflow-visible md:rounded-none md:border-0 md:bg-transparent xl:grid-cols-3">
                {g.items.map((p) => (
                  <li key={p.id} className="md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card md:transition-colors md:hover:border-ink/20">
                    <ProductRow p={p} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function ProductRow({ p }: { p: Row }) {
  const photo = mediaUrl(p.photos[0]);
  const stock =
    p.stock === 0
      ? { text: "Sold out", cls: "text-danger" }
      : p.stock <= p.low_stock_threshold
        ? { text: `Low stock: ${p.stock} left`, cls: "text-unpaid" }
        : { text: `${p.stock} in stock`, cls: "text-muted-foreground" };
  return (
    <Link href={`/app/products/${p.id}`} className="flex items-center gap-3 p-3 transition-colors active:bg-muted">
      <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-xl bg-mist">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- already compressed on upload
          <img src={photo} alt="" className={cn("size-full object-cover", p.hidden && "opacity-50")} loading="lazy" />
        ) : (
          <ImageIcon className="size-6 text-ink/40" aria-hidden />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-semibold">{p.name}</span>
        <span className="tabular font-mono text-sm font-medium">{formatNaira(p.price_kobo)}</span>
        <span className={cn("text-sm", stock.cls)}>
          {stock.text}
          {p.variants.length > 0 && <span className="text-muted-foreground"> · {p.variants.length} options</span>}
        </span>
        {p.hidden && (
          <span className="mt-1 hidden w-fit items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground md:flex">
            <EyeOff className="size-3.5" aria-hidden />
            Hidden
          </span>
        )}
      </span>
      {p.hidden && (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground md:hidden">
          <EyeOff className="size-3.5" aria-hidden />
          Hidden
        </span>
      )}
      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </Link>
  );
}
