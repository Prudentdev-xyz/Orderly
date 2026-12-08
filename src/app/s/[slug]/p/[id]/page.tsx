import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getStore, listLiveStores } from "@/lib/storefront";
import { formatNaira } from "@/lib/format";
import { Gallery } from "./gallery";
import { BuyBox } from "./buy-box";

export async function generateStaticParams({ params }: { params: { slug: string } }) {
  const store = (await listLiveStores()).find((s) => s.slug === params.slug);
  return (store?.productIds ?? []).map((id) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/s/[slug]/p/[id]">): Promise<Metadata> {
  "use cache";
  const { slug, id } = await params;
  const store = await getStore(slug);
  const p = store?.products.find((x) => x.id === id);
  if (!store || !p) return { title: "Product not found", robots: { index: false } };
  const description = p.description || `${formatNaira(p.priceKobo)} at ${store.name}.`;
  return {
    title: p.name,
    description,
    openGraph: {
      title: `${p.name} · ${formatNaira(p.priceKobo)}`,
      description,
      siteName: store.name,
      images: p.photos[0] ? [{ url: p.photos[0], alt: p.name }] : undefined,
    },
  };
}

export default function ProductPage({ params }: PageProps<"/s/[slug]/p/[id]">) {
  return (
    <Suspense>
      <Product params={params} />
    </Suspense>
  );
}

async function Product({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  const store = await getStore(slug);
  const p = store?.products.find((x) => x.id === id);
  if (!store || !p) notFound();
  const category = store.categories.find((c) => c.id === p.categoryId);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <Link
        href={`/s/${store.slug}`}
        className="-ml-2 inline-flex h-10 items-center gap-1 rounded-full pr-3 pl-1 text-[15px] font-semibold text-(--s-muted) transition-colors hover:text-(--s-text)"
      >
        <ChevronLeft className="size-5" aria-hidden />
        {category ? category.name : "All products"}
      </Link>

      <div className="mt-2 grid gap-6 md:mt-4 md:grid-cols-2 md:gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-14">
        <Gallery photos={p.photos} name={p.name} />

        <div className="flex flex-col gap-5 md:sticky md:top-24 md:self-start">
          <div className="flex flex-col gap-2">
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.02em] text-balance md:text-3xl lg:text-4xl lg:tracking-[-0.025em]">
              {p.name}
            </h1>
            <p className="tabular text-xl font-semibold md:text-2xl">{formatNaira(p.priceKobo)}</p>
          </div>

          <BuyBox
            product={{
              id: p.id,
              name: p.name,
              priceKobo: p.priceKobo,
              photo: p.photos[0] ?? null,
              stock: p.stock,
              variants: p.variants,
            }}
          />

          {p.description && (
            <div className="border-t border-(--s-text)/10 pt-5">
              <h2 className="mb-2 text-sm font-semibold">About this item</h2>
              <p className="text-[15px] leading-relaxed whitespace-pre-line text-(--s-muted) md:text-base">{p.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
