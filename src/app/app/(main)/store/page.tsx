import type { Metadata } from "next";
import { headers } from "next/headers";
import { requireSeller } from "@/lib/auth";
import { mediaUrl } from "@/lib/media";
import { displayPhone } from "@/lib/format";
import { PageHeader } from "@/components/page-header";
import { StoreForm } from "./store-form";

export const metadata: Metadata = { title: "Store" };

export default async function StorePage() {
  const { supabase, store } = await requireSeller();
  const [{ data: categories }, { data: products }, h] = await Promise.all([
    supabase.from("categories").select("name").eq("store_id", store.id).order("position"),
    supabase
      .from("products")
      .select("id, name, price_kobo, photos, stock")
      .eq("store_id", store.id)
      .eq("hidden", false)
      .order("created_at", { ascending: false })
      .limit(4),
    headers(),
  ]);
  const host = h.get("host") ?? "orderly-ecru.vercel.app";

  return (
    <>
      <PageHeader eyebrow="Your store page" title="Store" />
      <StoreForm
        host={host}
        store={{
          name: store.name,
          slug: store.slug,
          about: store.about ?? "",
          phone: displayPhone(store.phone),
          address: store.address ?? "",
          delivery: store.delivery_fee_kobo ? String(store.delivery_fee_kobo / 100) : "",
          theme: store.theme,
          logoPath: store.logo_path,
          coverPath: store.cover_path,
          published: store.published,
        }}
        categories={(categories ?? []).map((c) => c.name)}
        products={(products ?? []).map((p) => ({
          id: p.id,
          name: p.name,
          priceKobo: p.price_kobo,
          photo: mediaUrl(p.photos?.[0]),
          soldOut: p.stock === 0,
        }))}
        productCount={products?.length ?? 0}
      />
    </>
  );
}
