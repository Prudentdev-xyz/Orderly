import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getStore, listLiveStores } from "@/lib/storefront";
import { getTheme, themeVars } from "@/lib/themes";
import { whatsappLink } from "@/lib/whatsapp";
import { SITE_URL, storePath } from "@/lib/seo";
import { StoreProvider } from "./store-context";
import { StoreHeader } from "./store-header";
import { StoreFooter } from "./store-footer";
import { CartDrawer } from "./cart-drawer";

export async function generateStaticParams() {
  return (await listLiveStores()).map((s) => ({ slug: s.slug }));
}

// Search results and link previews in WhatsApp and Instagram: store name,
// about line, and the cover photo (or logo) as the picture.
export async function generateMetadata({ params }: LayoutProps<"/s/[slug]">): Promise<Metadata> {
  "use cache";
  const { slug } = await params;
  const store = await getStore(slug);
  if (!store) return { title: "Store not found", robots: { index: false } };
  const description = store.about
    ? `${store.about} Shop ${store.name} online and order on WhatsApp.`
    : `Shop ${store.name} online: ${store.products.length} products. Order and pay on WhatsApp.`;
  const image = store.coverUrl ?? store.logoUrl;
  const url = `${SITE_URL}${storePath(store.slug)}`;
  return {
    title: { absolute: `${store.name} · Shop online`, template: `%s · ${store.name}` },
    description: description.slice(0, 300),
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: store.name,
      title: store.name,
      description,
      url,
      locale: "en_NG",
      images: image ? [{ url: image, alt: store.name }] : undefined,
    },
    twitter: { card: image ? "summary_large_image" : "summary", title: store.name, description },
  };
}

export default function StoreLayout({ children, params }: LayoutProps<"/s/[slug]">) {
  return (
    <Suspense fallback={<StoreSkeleton />}>
      <StoreFrame params={params}>{children}</StoreFrame>
    </Suspense>
  );
}

async function StoreFrame({ params, children }: { params: Promise<{ slug: string }>; children: React.ReactNode }) {
  const { slug } = await params;
  const store = await getStore(slug);
  if (!store) notFound();
  const theme = getTheme(store.theme);
  const vars = themeVars(theme);
  const storeUrl = `${SITE_URL}${storePath(store.slug)}`;
  const chat = whatsappLink(store.whatsapp, `Hi ${store.name}, I'm on your store: ${storeUrl}`);

  return (
    <StoreProvider slug={store.slug}>
      <div style={vars} className="group/store flex flex-1 flex-col bg-(--s-bg) text-(--s-text)">
        <StoreHeader name={store.name} logoUrl={store.logoUrl} />
        <main className="flex-1">{children}</main>
        <StoreFooter
          slug={store.slug}
          name={store.name}
          about={store.about}
          phone={store.phone}
          address={store.address}
          logoUrl={store.logoUrl}
          dark={theme.dark}
        />
        {chat && (
          <a
            href={chat}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with ${store.name} on WhatsApp`}
            className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 flex size-14 items-center justify-center gap-2 rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105 active:scale-95 group-has-[[data-buy-bar]]/store:bottom-[calc(5.75rem+env(safe-area-inset-bottom))] md:right-6 md:bottom-6 md:group-has-[[data-buy-bar]]/store:bottom-6 lg:h-14 lg:w-auto lg:px-5"
          >
            <MessageCircle className="size-6" aria-hidden />
            <span className="hidden text-[15px] font-semibold lg:inline">Chat with us</span>
          </a>
        )}
      </div>
      <CartDrawer storeName={store.name} storeUrl={storeUrl} whatsapp={store.whatsapp} vars={vars} />
    </StoreProvider>
  );
}

// Neutral placeholder while the store loads (the theme isn't known yet).
function StoreSkeleton() {
  return (
    <div className="flex flex-1 flex-col bg-white" aria-busy="true" aria-label="Loading store">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 md:h-[72px] md:px-6 lg:px-8">
        <span className="size-9 animate-pulse rounded-xl bg-neutral-100 md:size-10" />
        <span className="h-4 w-32 animate-pulse rounded bg-neutral-100" />
      </div>
      <div className="mx-auto w-full max-w-6xl px-4 md:px-6 lg:px-8">
        <div className="aspect-[16/10] animate-pulse rounded-2xl bg-neutral-100 sm:aspect-[2/1] lg:aspect-[3/1]" />
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:gap-x-5 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="aspect-square animate-pulse rounded-2xl bg-neutral-100" />
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-neutral-100" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
