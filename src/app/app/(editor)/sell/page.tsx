import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { EditorHeader } from "@/components/editor-header";
import { NewOrderForm } from "../orders/new/new-order-form";
import { pickProducts } from "../orders/pick-products";

export const metadata: Metadata = { title: "Sell in person" };

// POS: a buyer is in front of the seller (shop, market stall, pop-up).
export default async function SellPage() {
  const { supabase, store } = await requireSeller();
  const products = await pickProducts(supabase, store.id);
  return (
    <>
      <EditorHeader title="Sell in person" back="/app" />
      <NewOrderForm products={products} mode="pos" />
    </>
  );
}
