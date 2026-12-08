import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { EditorHeader } from "@/components/editor-header";
import { ProductForm } from "../product-form";

export const metadata: Metadata = { title: "Add product" };

export default async function NewProductPage() {
  const { supabase, store } = await requireSeller();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, name")
    .eq("store_id", store.id)
    .order("position");

  return (
    <>
      <EditorHeader title="Add product" back="/app/products" />
      <ProductForm categories={categories ?? []} />
    </>
  );
}
