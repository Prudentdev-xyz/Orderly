"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { listBanks, resolveAccountName, type ResolveResult } from "@/lib/paystack";
import { normalizePhone, slugify } from "@/lib/format";

const ACCOUNT_RE = /^[0-9]{10}$/;

// Looks up the account holder's name so the seller can confirm it before we
// save it as her payout account (Architecture: check bank details first).
export async function checkAccount(
  bankCode: string,
  accountNumber: string,
): Promise<ResolveResult> {
  await requireUser(); // Only signed-in sellers may spend our Paystack calls.
  if (!ACCOUNT_RE.test(accountNumber)) {
    return { ok: false, message: "Account numbers are 10 digits." };
  }
  const banks = await listBanks();
  if (!banks.some((b) => b.code === bankCode)) {
    return { ok: false, message: "Pick your bank from the list." };
  }
  return resolveAccountName(bankCode, accountNumber);
}

export type SetupState = {
  error?: string;
  fields?: Partial<Record<"storeName" | "whatsapp" | "bank", string>>;
};

export async function createStore(
  _prev: SetupState,
  formData: FormData,
): Promise<SetupState> {
  const { supabase, userId } = await requireUser();

  const storeName = String(formData.get("storeName") ?? "").trim();
  const whatsappRaw = String(formData.get("whatsapp") ?? "");
  const bankCode = String(formData.get("bankCode") ?? "");
  const accountNumber = String(formData.get("accountNumber") ?? "");
  const confirmed = formData.get("confirmed") === "yes";

  const fields: SetupState["fields"] = {};
  if (storeName.length < 2 || storeName.length > 60)
    fields.storeName = "Store name should be 2 to 60 characters.";
  const whatsapp = normalizePhone(whatsappRaw);
  if (!whatsapp)
    fields.whatsapp = "Enter your WhatsApp number, like 0803 123 4567.";
  if (!confirmed) fields.bank = "Confirm the account name first.";
  if (Object.keys(fields).length) return { fields };

  // Never trust the name the browser shows: look it up again on the server.
  // Cached, so this is usually free.
  const banks = await listBanks();
  const bank = banks.find((b) => b.code === bankCode);
  if (!bank || !ACCOUNT_RE.test(accountNumber))
    return { fields: { bank: "Pick your bank and enter a 10-digit account." } };
  const resolved = await resolveAccountName(bankCode, accountNumber);
  if (!resolved.ok) return { fields: { bank: resolved.message } };

  // 1. Seller row. Upsert, so a half-finished setup can be finished later.
  const { error: sellerError } = await supabase.from("sellers").upsert({
    id: userId,
    name: titleCase(resolved.accountName).slice(0, 80),
    whatsapp_number: whatsapp!,
  });
  if (sellerError) return { error: "We couldn't save your profile. Try again." };

  // 2. Store, unless an earlier try already made it. Retry with a short
  //    suffix if another store already has the link.
  const { data: existing } = await supabase
    .from("stores")
    .select("id")
    .eq("seller_id", userId)
    .maybeSingle();
  if (!existing) {
    const base = slugify(storeName);
    let saved = false;
    for (let i = 0; i < 4 && !saved; i++) {
      const slug = i === 0 ? base : `${base.slice(0, 35)}-${randomSuffix()}`;
      const { error } = await supabase.from("stores").insert({
        seller_id: userId,
        name: storeName,
        slug,
        phone: whatsapp,
      });
      if (!error) saved = true;
      else if (error.code !== "23505")
        return { error: "We couldn't create your store. Try again." };
    }
    if (!saved) return { error: "We couldn't create your store link. Try another name." };
  }

  // 3. Payout account. Server-write-only table, so the admin client writes
  //    it, and only after the name check above.
  const { error: payoutError } = await createAdminClient()
    .from("payout_accounts")
    .upsert(
      {
        seller_id: userId,
        bank_code: bank.code,
        bank_name: bank.name,
        account_number: accountNumber,
        account_name: resolved.accountName,
        confirmed: true,
      },
      { onConflict: "seller_id" },
    );
  if (payoutError) return { error: "We couldn't save your bank account. Try again." };

  redirect("/app");
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
}

function randomSuffix() {
  return Math.random().toString(36).slice(2, 6);
}
