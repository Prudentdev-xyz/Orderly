"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { requireSeller } from "@/lib/auth";
import { nairaToKobo, normalizePhone } from "@/lib/format";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOrder, recordCash, type OrderItemInput } from "@/lib/orders";
import { storeTag } from "@/lib/storefront";

export type NewOrderState = {
  error?: string;
  fields?: Partial<Record<"name" | "phone" | "delivery" | "items", string>>;
};

// The seller makes an order for a buyer she's chatting with. Prices come from
// her products in the database; she only picks items and quantities.
export async function createLinkOrder(
  items: OrderItemInput[],
  _prev: NewOrderState,
  formData: FormData,
): Promise<NewOrderState> {
  const { store } = await requireSeller();
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  const deliveryRaw = String(formData.get("delivery") ?? "").trim();
  const delivery = deliveryRaw ? nairaToKobo(deliveryRaw) : 0;

  const fields: NewOrderState["fields"] = {};
  if (name.length < 2) fields.name = "Enter the buyer's name.";
  if (!phone) fields.phone = "Enter the buyer's phone number, like 0803 123 4567.";
  if (delivery === null || delivery > 100000000) fields.delivery = "Enter delivery in naira, like 2,500, or leave it empty.";
  const clean = (Array.isArray(items) ? items : [])
    .filter((i) => typeof i?.productId === "string" && Number.isInteger(i.quantity) && i.quantity > 0)
    .slice(0, 50);
  if (!clean.length) fields.items = "Add at least one product.";
  if (Object.keys(fields).length) return { fields };

  const made = await createOrder({
    storeId: store.id,
    source: "link",
    buyerName: name,
    buyerPhone: phone!,
    deliveryFeeKobo: delivery ?? 0,
    items: clean,
  });
  if (!made.ok) return { error: made.error };
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  redirect(`/app/orders/${made.id}?new=1`);
}

export type OrderActionState = { error?: string };

// Paid -> Sent -> Delivered. Each step only from the one before it.
export async function advanceOrder(id: string, to: "shipped" | "completed"): Promise<OrderActionState> {
  const { userId } = await requireSeller();
  const from = to === "shipped" ? "paid" : "shipped";
  const { data } = await createAdminClient()
    .from("orders")
    .update(to === "shipped" ? { state: "shipped", shipped_at: new Date().toISOString() } : { state: "completed", completed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("seller_id", userId)
    .eq("state", from)
    .select("id");
  if (!data?.length) return { error: "This order changed. Refresh the page." };
  revalidatePath("/app", "layout");
  return {};
}

// Cancel an unpaid order: its items go back on sale.
export async function cancelOrder(id: string): Promise<OrderActionState> {
  const { userId, store } = await requireSeller();
  const { data } = await createAdminClient().rpc("cancel_order", { p_order: id, p_seller: userId });
  if (!data) return { error: "Only unpaid orders can be cancelled." };
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  return {};
}

// In-person sale. Cash: recorded as paid and handed over on the spot.
// Paystack: the buyer scans a code and pays on their own phone; the order
// turns Paid only when Paystack confirms it.
export async function createPosSale(
  items: OrderItemInput[],
  _prev: NewOrderState,
  formData: FormData,
): Promise<NewOrderState> {
  const { store, userId } = await requireSeller();
  const pay = formData.get("pay") === "cash" ? "cash" : "paystack";
  const name = String(formData.get("name") ?? "").trim().slice(0, 80);
  const phoneRaw = String(formData.get("phone") ?? "").trim();
  const phone = phoneRaw ? normalizePhone(phoneRaw) : null;

  const fields: NewOrderState["fields"] = {};
  if (phoneRaw && !phone) fields.phone = "Check the phone number, or leave it empty.";
  const clean = (Array.isArray(items) ? items : [])
    .filter((i) => typeof i?.productId === "string" && Number.isInteger(i.quantity) && i.quantity > 0)
    .slice(0, 50);
  if (!clean.length) fields.items = "Add at least one product.";
  if (Object.keys(fields).length) return { fields };

  const made = await createOrder({
    storeId: store.id,
    source: "pos",
    buyerName: name,
    buyerPhone: phone,
    deliveryFeeKobo: 0,
    items: clean,
  });
  if (!made.ok) return { error: made.error };
  if (pay === "cash" && !(await recordCash(made.id, userId))) {
    return { error: "The sale was saved but cash wasn't recorded. Open it in Orders and try again." };
  }
  revalidatePath("/app", "layout");
  updateTag(storeTag(store.slug));
  redirect(`/app/orders/${made.id}?${pay === "cash" ? "sold" : "scan"}=1`);
}

// Cash for an in-person sale that was waiting for Paystack (the buyer paid
// cash after all).
export async function takeCash(id: string): Promise<OrderActionState> {
  const { userId } = await requireSeller();
  if (!(await recordCash(id, userId))) return { error: "Only unpaid in-person sales can be paid in cash." };
  revalidatePath("/app", "layout");
  return {};
}
