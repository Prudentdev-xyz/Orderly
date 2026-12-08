"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { normalizePhone } from "@/lib/format";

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
