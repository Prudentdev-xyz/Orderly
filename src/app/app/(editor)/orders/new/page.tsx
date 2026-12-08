import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { mediaUrl } from "@/lib/media";
import { EditorHeader } from "@/components/editor-header";
import { NewOrderForm, type PickProduct } from "./new-order-form";

export const metadata: Metadata = { title: "New order" };

type Row = {
  id: string;
  name: string;
  price_kobo: number;
  photos: string[];
  stock: number;
  variants: { id: string; label: string; stock: number; position: number }[];
};

export default async function NewOrderPage() {
  const { supabase, store } = await requireSeller();
  const { data } = await supabase
    .from("products")
    .select("id, name, price_kobo, photos, stock, variants(id, label, stock, position)")
    .eq("store_id", store.id)
    .eq("hidden", false)
    .order("name")
    .returns<Row[]>();

  const products: PickProduct[] = (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    priceKobo: p.price_kobo,
    photo: mediaUrl(p.photos[0]),
    stock: p.stock,
    variants: [...p.variants].sort((a, b) => a.position - b.position).map((v) => ({ id: v.id, label: v.label, stock: v.stock })),
  }));

  return (
    <>
      <EditorHeader title="New order" back="/app/orders" />
      <NewOrderForm
        products={products}
        delivery={store.delivery_fee_kobo ? String(store.delivery_fee_kobo / 100) : ""}
      />
    </>
  );
}
