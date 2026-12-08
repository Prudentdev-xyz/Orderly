import "server-only";
import { cacheLife } from "next/cache";

// Paystack calls that use the secret key. Server only, never the browser.

const API = "https://api.paystack.co";

export const isTestMode = (process.env.PAYSTACK_SECRET_KEY ?? "").startsWith(
  "sk_test_",
);

// In test mode Paystack only resolves account names for its Test Bank
// (code 001, any 10 digits). It is not in the bank list, so we add it.
export const TEST_BANK = { name: "Test Bank (test mode)", code: "001" };

export type Bank = { name: string; code: string };

function headers() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new Error("PAYSTACK_SECRET_KEY is not set");
  return { Authorization: `Bearer ${key}` };
}

export async function listBanks(): Promise<Bank[]> {
  "use cache";
  cacheLife("days");
  const res = await fetch(`${API}/bank?country=nigeria&perPage=100&use_cursor=false`, {
    headers: headers(),
  });
  if (!res.ok) throw new Error(`Paystack bank list failed: ${res.status}`);
  const body = (await res.json()) as {
    data: { name: string; code: string; active: boolean }[];
  };
  const seen = new Set<string>();
  const banks: Bank[] = [];
  for (const b of body.data) {
    if (!b.active || seen.has(b.code)) continue;
    seen.add(b.code);
    banks.push({ name: b.name, code: b.code });
  }
  banks.sort((a, b) => a.name.localeCompare(b.name));
  return isTestMode ? [TEST_BANK, ...banks] : banks;
}

export type ResolveResult =
  | { ok: true; accountName: string }
  | { ok: false; message: string };

// Cached per bank and account number, so confirming the name and then saving
// the profile costs one Paystack call, not two.
export async function resolveAccountName(
  bankCode: string,
  accountNumber: string,
): Promise<ResolveResult> {
  "use cache";
  cacheLife("hours");
  const url = `${API}/bank/resolve?account_number=${encodeURIComponent(accountNumber)}&bank_code=${encodeURIComponent(bankCode)}`;
  const res = await fetch(url, { headers: headers() });
  const body = (await res.json().catch(() => null)) as {
    status?: boolean;
    data?: { account_name?: string };
  } | null;
  if (res.ok && body?.status && body.data?.account_name) {
    return { ok: true, accountName: body.data.account_name };
  }
  return {
    ok: false,
    message:
      isTestMode && bankCode !== TEST_BANK.code
        ? "Payments are in test mode, so only Test Bank works for now. Pick Test Bank and any 10 digits."
        : "We couldn't find that account. Check the bank and the 10-digit number.",
  };
}

// ---- Payments (Phase 4) ---------------------------------------------------

// Orderly's share of each paid order, in percent (Phase 4 decision). The
// seller's subaccount receives the rest straight into her bank account.
export const ORDERLY_FEE_PERCENT = 1.5;

type PaystackBody<T> = { status?: boolean; message?: string; data?: T };

async function call<T>(path: string, init?: RequestInit): Promise<PaystackBody<T> & { httpOk: boolean }> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: { ...headers(), "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  const body = ((await res.json().catch(() => ({}))) ?? {}) as PaystackBody<T>;
  return { ...body, httpOk: res.ok };
}

// One subaccount per seller, so Paystack settles her share to her own bank
// account and sends the Orderly fee to the main account.
export async function createSubaccount(input: {
  businessName: string;
  bankCode: string;
  accountNumber: string;
}): Promise<{ ok: true; code: string } | { ok: false; message: string }> {
  const r = await call<{ subaccount_code?: string }>("/subaccount", {
    method: "POST",
    body: JSON.stringify({
      business_name: input.businessName.slice(0, 100),
      settlement_bank: input.bankCode,
      account_number: input.accountNumber,
      percentage_charge: ORDERLY_FEE_PERCENT,
    }),
  });
  if (r.httpOk && r.status && r.data?.subaccount_code) return { ok: true, code: r.data.subaccount_code };
  return { ok: false, message: r.message ?? "Paystack didn't accept the payout account." };
}

// Start a payment. The buyer is sent to authorizationUrl, then back to
// callbackUrl. The amount comes from the order on our server, never the browser.
export async function initializeTransaction(input: {
  email: string;
  amountKobo: number;
  reference: string;
  callbackUrl: string;
  subaccount: string | null;
  metadata: Record<string, unknown>;
}): Promise<{ ok: true; authorizationUrl: string } | { ok: false; message: string }> {
  const r = await call<{ authorization_url?: string }>("/transaction/initialize", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      amount: input.amountKobo,
      currency: "NGN",
      reference: input.reference,
      callback_url: input.callbackUrl,
      ...(input.subaccount ? { subaccount: input.subaccount, bearer: "subaccount" } : {}),
      metadata: input.metadata,
    }),
  });
  if (r.httpOk && r.status && r.data?.authorization_url) {
    return { ok: true, authorizationUrl: r.data.authorization_url };
  }
  return { ok: false, message: r.message ?? "Paystack couldn't start the payment." };
}

export type VerifiedTransaction = {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency: string;
};

// Ask Paystack directly whether a payment succeeded. A server-to-server
// check, used when the buyer returns from paying in case the signed
// notification hasn't arrived yet. Never trusts anything from the browser.
export async function verifyTransaction(reference: string): Promise<VerifiedTransaction | null> {
  const r = await call<VerifiedTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
  return r.httpOk && r.status && r.data ? r.data : null;
}
