import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { EditorHeader } from "@/components/editor-header";
import { NewOrderForm } from "./new-order-form";
import { pickProducts } from "../pick-products";

export const metadata: Metadata = { title: "New order" };

export default async function NewOrderPage() {
  const { supabase, store } = await requireSeller();
  const products = await pickProducts(supabase, store.id);
  return (
    <>
      <EditorHeader title="New order" back="/app/orders" />
      <NewOrderForm products={products} delivery={store.delivery_fee_kobo ? String(store.delivery_fee_kobo / 100) : ""} />
    </>
  );
}
