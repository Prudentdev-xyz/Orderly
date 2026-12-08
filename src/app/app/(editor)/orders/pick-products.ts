import "server-only";
import { mediaUrl } from "@/lib/media";
import type { PickProduct } from "./new/new-order-form";

type Row = {
  id: string;
  name: string;
  price_kobo: number;
  photos: string[];
  stock: number;
  variants: { id: string; label: string; stock: number; position: number }[];
};

type Client = Awaited<ReturnType<typeof import("@/lib/auth").requireSeller>>["supabase"];

// Products a seller can put in an order: the ones buyers can see.
export async function pickProducts(supabase: Client, storeId: string): Promise<PickProduct[]> {
  const { data } = await supabase
    .from("products")
    .select("id, name, price_kobo, photos, stock, variants(id, label, stock, position)")
    .eq("store_id", storeId)
    .eq("hidden", false)
    .order("name")
    .returns<Row[]>();
  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    priceKobo: p.price_kobo,
    photo: mediaUrl(p.photos[0]),
    stock: p.stock,
    variants: [...p.variants].sort((a, b) => a.position - b.position).map((v) => ({ id: v.id, label: v.label, stock: v.stock })),
  }));
}
