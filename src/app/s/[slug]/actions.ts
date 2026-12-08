"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { normalizePhone } from "@/lib/format";
import { updateTag } from "next/cache";
import { createOrder } from "@/lib/orders";
import { storeTag } from "@/lib/storefront";

export type JoinState = { ok?: boolean; error?: string };

// Footer sign-up box: a buyer leaves their WhatsApp number and it lands in
// the seller's customer list. Buyers are signed out and customers are private
// to the seller, so the server adds the row after checking the store is live.
export async function joinList(slug: string, _prev: JoinState, formData: FormData): Promise<JoinState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (!phone) return { error: "Enter a WhatsApp number, like 0803 123 4567." };

  const admin = createAdminClient();
  const { data: store } = await admin
    .from("stores")
    .select("seller_id")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!store) return { error: "This store isn't taking sign-ups right now." };

  const { error } = await admin
    .from("customers")
    .insert({ seller_id: store.seller_id, phone, name: name || null });
  // 23505: already on the list. Same answer, so the box never reveals who is.
  if (error && error.code !== "23505") return { error: "Couldn't add you. Try again." };
  return { ok: true };
}

export type CheckoutState = { token?: string; error?: string; fields?: { name?: string; phone?: string } };

// Store checkout: the order is made on the server from the cart's product and
// option ids and quantities only. Prices, delivery fee and totals come from
// the database, never from the browser.
export async function checkout(
  slug: string,
  items: { productId: string; variantId: string | null; quantity: number }[],
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const fields: CheckoutState["fields"] = {};
  if (name.length < 2) fields.name = "Enter your name.";
  if (!phone) fields.phone = "Enter your phone number, like 0803 123 4567.";
  if (fields.name || fields.phone) return { fields };

  const clean = (Array.isArray(items) ? items : [])
    .filter((i) => typeof i?.productId === "string" && Number.isInteger(i.quantity))
    .slice(0, 50)
    .map((i) => ({ productId: i.productId, variantId: i.variantId ?? null, quantity: i.quantity }));
  if (!clean.length) return { error: "Your cart is empty." };

  const { data: store } = await createAdminClient()
    .from("stores")
    .select("id, delivery_fee_kobo")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (!store) return { error: "This store isn't taking orders right now." };

  const made = await createOrder({
    storeId: store.id,
    source: "store",
    buyerName: name,
    buyerPhone: phone!,
    deliveryFeeKobo: Number(store.delivery_fee_kobo ?? 0),
    items: clean,
  });
  if (!made.ok) return { error: made.error };
  updateTag(storeTag(slug)); // stock changed: the store page shows it
  return { token: made.token };
}
