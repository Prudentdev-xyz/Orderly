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
