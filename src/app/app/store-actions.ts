"use server";

import { revalidatePath, updateTag } from "next/cache";
import { storeTag } from "@/lib/storefront";
import { requireSeller } from "@/lib/auth";
import { nairaToKobo, normalizePhone } from "@/lib/format";
import { isOwnMediaPath } from "@/lib/media";
import { isThemeSlug } from "@/lib/themes";

export type StoreState = {
  ok?: boolean;
  error?: string;
  fields?: Partial<Record<"name" | "about" | "phone" | "address" | "theme" | "photos" | "delivery", string>>;
};

export async function saveStore(_prev: StoreState, formData: FormData): Promise<StoreState> {
  const { supabase, userId, store } = await requireSeller();

  const name = String(formData.get("name") ?? "").trim();
  const about = String(formData.get("about") ?? "").trim();
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const theme = String(formData.get("theme") ?? "");
  const logo = String(formData.get("logoPath") ?? "");
  const cover = String(formData.get("coverPath") ?? "");
  const deliveryRaw = String(formData.get("delivery") ?? "").trim();
  const delivery = deliveryRaw ? nairaToKobo(deliveryRaw) : 0;

  const fields: StoreState["fields"] = {};
  if (name.length < 2 || name.length > 60) fields.name = "Store name should be 2 to 60 characters.";
  if (about.length > 280) fields.about = "Keep the about line under 280 characters.";
  const phone = phoneRaw ? normalizePhone(phoneRaw) : null;
  if (phoneRaw && !phone) fields.phone = "Enter a phone number, like 0803 123 4567.";
  if (address.length > 200) fields.address = "Keep the address under 200 characters.";
  if (!isThemeSlug(theme)) fields.theme = "Pick a theme.";
  if (delivery === null || delivery > 100000000) fields.delivery = "Enter the delivery fee in naira, like 2,500. Leave empty for none.";
  if ((logo && !isOwnMediaPath(logo, userId)) || (cover && !isOwnMediaPath(cover, userId)))
    fields.photos = "A photo didn't upload properly. Add it again.";
  if (Object.keys(fields).length) return { fields };

  const { error } = await supabase
    .from("stores")
    .update({
      name,
      about: about || null,
      phone,
      address: address || null,
      theme,
      logo_path: logo || null,
      cover_path: cover || null,
      delivery_fee_kobo: delivery ?? 0,
    })
    .eq("id", store.id);
  if (error) return { error: "We couldn't save your store. Try again." };

  // Remove replaced photos so old files don't pile up.
  const old = [store.logo_path, store.cover_path].filter(
    (p): p is string => Boolean(p) && p !== logo && p !== cover,
  );
  if (old.length) await supabase.storage.from("media").remove(old);

  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  return { ok: true };
}

export type PublishResult = { ok: true; published: boolean } | { ok: false; message: string };

// A store goes live only once it has something to sell.
export async function setPublished(published: boolean): Promise<PublishResult> {
  const { supabase, store } = await requireSeller();
  if (published) {
    const { count } = await supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("store_id", store.id)
      .eq("hidden", false);
    if (!count) return { ok: false, message: "Add at least one product before you publish." };
  }
  const { error } = await supabase.from("stores").update({ published }).eq("id", store.id);
  if (error) return { ok: false, message: "We couldn't change that. Try again." };
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  updateTag("stores:live");
  return { ok: true, published };
}
