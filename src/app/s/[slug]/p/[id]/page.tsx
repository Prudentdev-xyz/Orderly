import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { getStore, listLiveStores, type PublicProduct, type PublicStore } from "@/lib/storefront";
import { formatNaira } from "@/lib/format";
import { SITE_URL, jsonLd, productIdFrom, productPath, storePath } from "@/lib/seo";
import { Gallery } from "./gallery";
import { BuyBox } from "./buy-box";

export async function generateStaticParams({ params }: { params: { slug: string } }) {
  const store = (await listLiveStores()).find((s) => s.slug === params.slug);
  return (store?.products ?? []).map((p) => ({ id: productPath(params.slug, p.name, p.id).split("/").pop()! }));
}

// The link segment is "name-words-<id>"; older links with only the id work too.
async function find(slug: string, segment: string) {
  const id = productIdFrom(segment);
  const store = id ? await getStore(slug) : null;
  const product = store?.products.find((x) => x.id === id) ?? null;
  return { store, product };
}

export async function generateMetadata({ params }: PageProps<"/s/[slug]/p/[id]">): Promise<Metadata> {
  "use cache";
  const { slug, id } = await params;
  const { store, product: p } = await find(slug, id);
  if (!store || !p) return { title: "Product not found", robots: { index: false } };
  const price = formatNaira(p.priceKobo);
  const description = (
    p.description
      ? `${price}. ${p.description}`
      : `${p.name} for ${price} at ${store.name}. Order online and pay safely.`
  ).slice(0, 300);
  const url = `${SITE_URL}${productPath(store.slug, p.name, p.id)}`;
  return {
    title: `${p.name} · ${price}`,
    description,
    // Every spelling of the link points search engines to one address.
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      locale: "en_NG",
      title: `${p.name} · ${price}`,
      description,
      siteName: store.name,
      images: p.photos.length ? p.photos.slice(0, 4).map((u) => ({ url: u, alt: p.name })) : undefined,
    },
    twitter: { card: p.photos[0] ? "summary_large_image" : "summary", title: `${p.name} · ${price}`, description },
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
  const { store, product: p } = await find(slug, id);
  if (!store || !p) notFound();
  const category = store.categories.find((c) => c.id === p.categoryId);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(productSchema(store, p, category?.name))} />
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

// Structured data for rich results: name, photos, price in naira, whether
// it's in stock, the seller, and the breadcrumb back to the store.
function productSchema(store: PublicStore, p: PublicProduct, category: string | undefined) {
  const storeUrl = `${SITE_URL}${storePath(store.slug)}`;
  const url = `${SITE_URL}${productPath(store.slug, p.name, p.id)}`;
  const offer = (price: number, inStock: boolean, name?: string) => ({
    "@type": "Offer",
    url,
    name,
    price: (price / 100).toFixed(2),
    priceCurrency: "NGN",
    availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@type": "Organization", name: store.name, url: storeUrl },
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: p.name,
        description: p.description || undefined,
        image: p.photos.length ? p.photos : undefined,
        sku: p.id,
        category,
        brand: { "@type": "Brand", name: store.name },
        offers: p.variants.length
          ? p.variants.map((v) => offer(p.priceKobo, v.stock > 0, v.label))
          : offer(p.priceKobo, p.stock > 0),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: store.name, item: storeUrl },
          ...(category ? [{ "@type": "ListItem", position: 2, name: category, item: storeUrl }] : []),
          { "@type": "ListItem", position: category ? 3 : 2, name: p.name, item: url },
        ],
      },
    ],
  };
}
