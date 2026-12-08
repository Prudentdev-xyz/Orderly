"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { SITE_URL } from "@/lib/seo";
import { startPayment } from "@/lib/orders";

export type PayState = { error?: string };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// The buyer taps Pay: the server starts a Paystack payment for the order's
// own total and sends the buyer to Paystack's secure page.
export async function pay(token: string, _prev: PayState, formData: FormData): Promise<PayState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (email && !EMAIL.test(email)) return { error: "Check the email address, or leave it empty." };
  // Paystack sends the buyer back to the site they paid from: the live site,
  // or this computer while testing. Never to any other address.
  const host = (await headers()).get("host") ?? "";
  const origin = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ? `http://${host}` : SITE_URL;
  const started = await startPayment(token, email || null, origin);
  if (!started.ok) return { error: started.error };
  redirect(started.url);
}
