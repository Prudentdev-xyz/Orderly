import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getStore, type PublicStore } from "@/lib/storefront";
import { SITE_URL, jsonLd, productPath, storePath } from "@/lib/seo";
import { Catalog } from "./catalog";

export default function StoreHomePage({ params }: PageProps<"/s/[slug]">) {
  return (
    <Suspense>
      <StoreHome params={params} />
    </Suspense>
  );
}

async function StoreHome({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const store = await getStore(slug);
  if (!store) notFound();

  return (
    <div className="mx-auto max-w-6xl px-4 pt-3 md:px-6 md:pt-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(storeSchema(store))} />

      {/* Cover with the store name on it. Taller on phones, a wide band on laptops. */}
      <section className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-(--s-card) sm:aspect-[2/1] md:rounded-3xl lg:aspect-[3/1]">
        {store.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element -- compressed on upload
          <img
            src={store.coverUrl}
            alt={`${store.name} cover photo`}
            className="absolute inset-0 size-full object-cover"
            fetchPriority="high"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute inset-x-4 bottom-4 text-white md:inset-x-8 md:bottom-7 lg:inset-x-10 lg:bottom-9">
          <h1 className="text-[28px] leading-tight font-semibold tracking-[-0.02em] text-balance md:text-4xl lg:text-5xl lg:tracking-[-0.03em]">
            {store.name}
          </h1>
          {store.about && (
            <p className="mt-1.5 line-clamp-2 max-w-2xl text-[15px] leading-snug text-white/90 md:mt-2 md:text-lg">
              {store.about}
            </p>
          )}
        </div>
      </section>

      <Catalog categories={store.categories} products={store.products} storeName={store.name} />
    </div>
  );
}

// Structured data so search engines understand this is a shop: its name,
// contact details, and the products it sells.
function storeSchema(store: PublicStore) {
  const url = `${SITE_URL}${storePath(store.slug)}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Store",
        "@id": `${url}#store`,
        name: store.name,
        url,
        description: store.about || undefined,
        image: store.coverUrl ?? store.logoUrl ?? undefined,
        logo: store.logoUrl ?? undefined,
        telephone: store.phone ?? undefined,
        address: store.address
          ? { "@type": "PostalAddress", streetAddress: store.address, addressCountry: "NG" }
          : undefined,
        currenciesAccepted: "NGN",
      },
      {
        "@type": "ItemList",
        name: `${store.name} products`,
        numberOfItems: store.products.length,
        itemListElement: store.products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${productPath(store.slug, p.name, p.id)}`,
          name: p.name,
        })),
      },
    ],
  };
}
