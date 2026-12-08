import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { supabasePublishableKey, supabaseUrl } from "@/lib/supabase/env";
import { mediaUrl } from "@/lib/media";

// Reads for the public store page (/s/[slug]). Cached per store and tagged,
// so a seller's save (see storeTag in the seller actions) shows on her store
// straight away, while buyers get a fast cached page the rest of the time.

export const storeTag = (slug: string) => `store:${slug}`;

export type PublicVariant = { id: string; label: string; stock: number };

export type PublicProduct = {
  id: string;
  name: string;
  description: string;
  priceKobo: number;
  photos: string[];
  categoryId: string | null;
  /** Total stock: the product's own, or the sum of its options. */
  stock: number;
  variants: PublicVariant[];
};

export type PublicStore = {
  id: string;
  slug: string;
  name: string;
  about: string;
  phone: string | null;
  address: string;
  theme: string;
  logoUrl: string | null;
  coverUrl: string | null;
  whatsapp: string | null;
  /** Flat delivery fee the seller set, added at checkout. */
  deliveryFeeKobo: number;
  categories: { id: string; name: string }[];
  products: PublicProduct[];
};

const SLUG = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

// No cookies: buyers are signed out, and row-level security only returns
// published stores and products that aren't hidden.
function publicClient() {
  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function getStore(slug: string): Promise<PublicStore | null> {
  "use cache";
  cacheTag(storeTag(slug));
  cacheLife("hours");

  if (!SLUG.test(slug)) return null;
  const sb = publicClient();
  const { data: store } = await sb
    .from("stores")
    .select("id, seller_id, name, slug, logo_path, cover_path, theme, about, phone, address, delivery_fee_kobo")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!store) return null;

  const [{ data: categories }, { data: products }, { data: seller }] = await Promise.all([
    sb.from("categories").select("id, name").eq("store_id", store.id).order("position"),
    sb
      .from("products")
      .select("id, name, description, price_kobo, photos, stock, category_id, variants(id, label, stock, position)")
      .eq("store_id", store.id)
      .order("created_at", { ascending: false }),
    // The seller's WhatsApp number is private to her account, so the public
    // key can't read it. Only this one column is read, for the chat button.
    createAdminClient().from("sellers").select("whatsapp_number").eq("id", store.seller_id).maybeSingle(),
  ]);

  return {
    id: store.id,
    slug: store.slug,
    name: store.name,
    about: store.about ?? "",
    phone: store.phone,
    address: store.address ?? "",
    theme: store.theme,
    logoUrl: mediaUrl(store.logo_path),
    coverUrl: mediaUrl(store.cover_path),
    whatsapp: seller?.whatsapp_number ?? store.phone ?? null,
    deliveryFeeKobo: Number(store.delivery_fee_kobo ?? 0),
    categories: categories ?? [],
    products: (products ?? []).map((p) => {
      const variants = [...(p.variants ?? [])]
        .sort((a, b) => a.position - b.position)
        .map((v) => ({ id: v.id, label: v.label, stock: v.stock }));
      return {
        id: p.id,
        name: p.name,
        description: p.description ?? "",
        priceKobo: p.price_kobo,
        photos: ((p.photos ?? []) as string[]).map((path) => mediaUrl(path)).filter((u): u is string => Boolean(u)),
        categoryId: p.category_id,
        stock: variants.length ? variants.reduce((n, v) => n + v.stock, 0) : p.stock,
        variants,
      };
    }),
  };
}

// Live stores and their visible products, for the sitemap and so Next.js can
// prepare their pages ahead of time. Stores that go live later are built on
// their first visit.
export type LiveStore = {
  slug: string;
  updatedAt: string;
  products: { id: string; name: string; updatedAt: string; photo: string | null }[];
};

export async function listLiveStores(): Promise<LiveStore[]> {
  "use cache";
  cacheTag("stores:live");
  cacheLife("hours");
  const { data } = await publicClient()
    .from("stores")
    .select("slug, updated_at, products(id, name, updated_at, photos)")
    .eq("published", true)
    .limit(500);
  return (data ?? []).map((s) => ({
    slug: s.slug,
    updatedAt: s.updated_at,
    products: ((s.products ?? []) as { id: string; name: string; updated_at: string; photos: string[] | null }[]).map(
      (p) => ({ id: p.id, name: p.name, updatedAt: p.updated_at, photo: mediaUrl(p.photos?.[0]) }),
    ),
  }));
}
