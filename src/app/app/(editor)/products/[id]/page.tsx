import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSeller } from "@/lib/auth";
import { EditorHeader } from "@/components/editor-header";
import { ProductForm } from "../product-form";
import { DeleteProduct } from "./delete-product";
import { ShareProduct } from "./share-product";
import { SITE_URL, productPath } from "@/lib/seo";
import { formatNaira } from "@/lib/format";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: PageProps<"/app/products/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { supabase, store } = await requireSeller();
  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, description, price_kobo, category_id, photos, stock, hidden, variants(id, label, stock, position)")
      .eq("id", id)
      .eq("store_id", store.id)
      .maybeSingle(),
    supabase.from("categories").select("id, name").eq("store_id", store.id).order("position"),
  ]);
  if (!product) notFound();

  const variants = [...(product.variants ?? [])].sort((a, b) => a.position - b.position);

  return (
    <>
      <EditorHeader
        title={product.name}
        back="/app/products"
        action={<DeleteProduct id={product.id} name={product.name} />}
      />
      <ShareProduct
        url={`${SITE_URL}${productPath(store.slug, product.name, product.id)}`}
        name={product.name}
        price={formatNaira(product.price_kobo)}
        storeName={store.name}
        visible={store.published && !product.hidden}
      />
      <ProductForm
        categories={categories ?? []}
        product={{
          id: product.id,
          name: product.name,
          description: product.description ?? "",
          priceKobo: product.price_kobo,
          categoryId: product.category_id ?? "",
          photos: product.photos ?? [],
          stock: product.stock,
          hidden: product.hidden,
          variants: variants.map((v) => ({ id: v.id, label: v.label, stock: v.stock })),
        }}
      />
    </>
  );
}
