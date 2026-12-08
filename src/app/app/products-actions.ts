"use server";

import { revalidatePath, updateTag } from "next/cache";
import { storeTag } from "@/lib/storefront";
import { redirect } from "next/navigation";
import { requireSeller } from "@/lib/auth";
import { nairaToKobo } from "@/lib/format";
import { isOwnMediaPath } from "@/lib/media";

// Product and category writes. Every query runs as the signed-in seller, so
// row-level security keeps her inside her own store; the checks here are for
// friendly messages, not for safety.

export type ProductState = {
  error?: string;
  fields?: Partial<Record<"name" | "price" | "stock" | "variants" | "photos", string>>;
};

type VariantInput = { id?: string; label: string; stock: number };

const UUID = /^[0-9a-f-]{36}$/;

export async function saveProduct(
  _prev: ProductState,
  formData: FormData,
): Promise<ProductState> {
  const { supabase, userId, store } = await requireSeller();

  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceKobo = nairaToKobo(String(formData.get("price") ?? ""));
  const categoryId = String(formData.get("categoryId") ?? "");
  const hasVariants = formData.get("hasVariants") === "yes";
  const hidden = formData.get("hidden") === "yes";
  const photos = parseJson<string[]>(formData.get("photos"), []);
  const variantsIn = parseJson<VariantInput[]>(formData.get("variants"), []);
  const stockRaw = String(formData.get("stock") ?? "0").trim();

  const fields: ProductState["fields"] = {};
  if (name.length < 1 || name.length > 100) fields.name = "Give the product a name (up to 100 characters).";
  if (priceKobo === null) fields.price = "Enter a price in naira, like 15000.";
  if (!Array.isArray(photos) || photos.length > 8 || !photos.every((p) => typeof p === "string" && isOwnMediaPath(p, userId)))
    fields.photos = "Photos didn't upload properly. Remove them and add again.";

  let stock = 0;
  let variants: VariantInput[] = [];
  if (hasVariants) {
    variants = (Array.isArray(variantsIn) ? variantsIn : [])
      .map((v) => ({
        id: typeof v.id === "string" && UUID.test(v.id) ? v.id : undefined,
        label: String(v.label ?? "").trim(),
        stock: Number(v.stock),
      }))
      .filter((v) => v.label);
    const labels = new Set(variants.map((v) => v.label.toLowerCase()));
    if (variants.length === 0) fields.variants = "Add at least one option, like Size 42.";
    else if (labels.size !== variants.length) fields.variants = "Each option needs a different name.";
    else if (variants.some((v) => v.label.length > 40 || !Number.isInteger(v.stock) || v.stock < 0 || v.stock > 100000))
      fields.variants = "Option names are up to 40 characters and stock is a whole number.";
    stock = variants.reduce((sum, v) => sum + (v.stock > 0 ? v.stock : 0), 0);
  } else {
    stock = Number(stockRaw || "0");
    if (!Number.isInteger(stock) || stock < 0 || stock > 100000) fields.stock = "Stock is a whole number, 0 or more.";
  }
  if (Object.keys(fields).length) return { fields };

  const row = {
    name,
    description: description || null,
    price_kobo: priceKobo!,
    category_id: UUID.test(categoryId) ? categoryId : null,
    photos,
    stock,
    hidden,
  };

  let productId = id;
  let removedPhotos: string[] = [];
  if (id) {
    if (!UUID.test(id)) return { error: "That product no longer exists." };
    const { data: before } = await supabase.from("products").select("photos").eq("id", id).maybeSingle();
    if (!before) return { error: "That product no longer exists." };
    removedPhotos = (before.photos as string[]).filter((p) => !photos.includes(p));
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return { error: "We couldn't save the product. Try again." };
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert({ ...row, store_id: store.id, seller_id: userId })
      .select("id")
      .single();
    if (error || !data) return { error: "We couldn't add the product. Try again." };
    productId = data.id;
  }

  // Variants: keep the ones still listed, delete the rest, add new ones.
  // Order items keep their own copy of the label, so deleting is safe.
  const { data: existing } = await supabase.from("variants").select("id").eq("product_id", productId);
  const keep = new Set(variants.filter((v) => v.id).map((v) => v.id));
  const drop = (existing ?? []).map((v) => v.id).filter((vid) => !keep.has(vid));
  if (drop.length) await supabase.from("variants").delete().in("id", drop);
  // Free up labels first, so renaming "S" to "M" and "M" to "S" can't clash.
  for (const [i, v] of variants.entries()) {
    if (v.id) await supabase.from("variants").update({ label: `~${i}-${v.id}`.slice(0, 40) }).eq("id", v.id);
  }
  for (const [i, v] of variants.entries()) {
    const values = { label: v.label, stock: v.stock, position: i };
    const { error } = v.id
      ? await supabase.from("variants").update(values).eq("id", v.id)
      : await supabase.from("variants").insert({ ...values, product_id: productId, seller_id: userId });
    if (error) return { error: "The product saved, but an option didn't. Open it and try again." };
  }

  if (removedPhotos.length) await supabase.storage.from("media").remove(removedPhotos);

  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  redirect("/app/products");
}

export type DeleteResult = { ok: true } | { ok: false; message: string };

// Delete only while a product has never been ordered. After that it can only
// be hidden, so old orders still point at it (Build Guide step 6).
export async function deleteProduct(id: string): Promise<DeleteResult> {
  const { supabase, store } = await requireSeller();
  if (!UUID.test(id)) return { ok: false, message: "That product no longer exists." };
  const { count } = await supabase
    .from("order_items")
    .select("id", { count: "exact", head: true })
    .eq("product_id", id);
  if ((count ?? 0) > 0)
    return { ok: false, message: "This product has orders, so it can't be deleted. Hide it instead." };
  const { data } = await supabase.from("products").delete().eq("id", id).select("photos").maybeSingle();
  if (!data) return { ok: false, message: "We couldn't delete it. Try again." };
  if ((data.photos as string[]).length) await supabase.storage.from("media").remove(data.photos as string[]);
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export type CategoryResult = { ok: true } | { ok: false; message: string };

function categoryError(code?: string): CategoryResult {
  return {
    ok: false,
    message: code === "23505" ? "You already have a category with that name." : "We couldn't save that. Try again.",
  };
}

export async function addCategory(name: string): Promise<CategoryResult> {
  const { supabase, userId, store } = await requireSeller();
  const clean = name.trim();
  if (clean.length < 1 || clean.length > 40) return { ok: false, message: "Category names are 1 to 40 characters." };
  const { data: last } = await supabase
    .from("categories")
    .select("position")
    .eq("store_id", store.id)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { error } = await supabase.from("categories").insert({
    store_id: store.id,
    seller_id: userId,
    name: clean,
    position: (last?.position ?? -1) + 1,
  });
  if (error) return categoryError(error.code);
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  return { ok: true };
}

export async function renameCategory(id: string, name: string): Promise<CategoryResult> {
  const { supabase, store } = await requireSeller();
  const clean = name.trim();
  if (!UUID.test(id)) return { ok: false, message: "That category no longer exists." };
  if (clean.length < 1 || clean.length > 40) return { ok: false, message: "Category names are 1 to 40 characters." };
  const { error } = await supabase.from("categories").update({ name: clean }).eq("id", id);
  if (error) return categoryError(error.code);
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  return { ok: true };
}

// Saves the whole order at once (the list the seller sees, top to bottom).
export async function reorderCategories(ids: string[]): Promise<CategoryResult> {
  const { supabase, store } = await requireSeller();
  if (!ids.every((i) => UUID.test(i))) return { ok: false, message: "Refresh and try again." };
  for (const [position, id] of ids.entries()) {
    const { error } = await supabase.from("categories").update({ position }).eq("id", id);
    if (error) return categoryError(error.code);
  }
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  return { ok: true };
}

// Products in a deleted category stay, just without a category.
export async function deleteCategory(id: string): Promise<CategoryResult> {
  const { supabase, store } = await requireSeller();
  if (!UUID.test(id)) return { ok: false, message: "That category no longer exists." };
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return categoryError(error.code);
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  return { ok: true };
}

function parseJson<T>(value: FormDataEntryValue | null, fallback: T): T {
  try {
    return typeof value === "string" && value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}
