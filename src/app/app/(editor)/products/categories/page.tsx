import type { Metadata } from "next";
import { requireSeller } from "@/lib/auth";
import { EditorHeader } from "@/components/editor-header";
import { CategoryList } from "./category-list";

export const metadata: Metadata = { title: "Categories" };

export default async function CategoriesPage() {
  const { supabase, store } = await requireSeller();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id, name, position").eq("store_id", store.id).order("position"),
    supabase.from("products").select("category_id").eq("store_id", store.id),
  ]);
  const counts = new Map<string, number>();
  for (const p of products ?? []) {
    if (p.category_id) counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
  }

  return (
    <>
      <EditorHeader title="Categories" back="/app/products" />
      <div className="flex w-full flex-col gap-2 px-5 pt-5 pb-10 md:max-w-2xl md:px-4 md:pt-8">
        <p className="text-base text-muted-foreground">
          Categories are the tabs on your store page, in this order.
        </p>
        <CategoryList
          // Fresh list from the server after every change.
          key={(categories ?? []).map((c) => `${c.id}:${c.name}:${counts.get(c.id) ?? 0}`).join("|")}
          initial={(categories ?? []).map((c) => ({ id: c.id, name: c.name, count: counts.get(c.id) ?? 0 }))}
        />
      </div>
    </>
  );
}
