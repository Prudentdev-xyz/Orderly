import { isValidPaystackSignature } from "@/lib/paystack-signature";
import { recordPayment } from "@/lib/orders";

// Paystack's signed payment notification: the only thing that marks an order
// Paid (with the server's own check as a backup). Set this URL in the
// Paystack dashboard: Settings > API Keys & Webhooks.
//
// 1. Check the signature on the raw body; anything unsigned is ignored.
// 2. Only successful NGN charges count.
// 3. The database checks the amount against the order and stores the
//    notification id, so a repeat or a forgery changes nothing.
export async function POST(request: Request) {
  const raw = await request.text();
  if (!isValidPaystackSignature(raw, request.headers.get("x-paystack-signature"))) {
    return new Response("invalid signature", { status: 401 });
  }

  let event: { event?: string; data?: { id?: number; reference?: string; amount?: number; currency?: string; status?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return new Response("bad body", { status: 400 });
  }

  const d = event.data;
  if (event.event !== "charge.success" || !d?.reference || typeof d.amount !== "number" || d.currency !== "NGN" || d.status !== "success") {
    // Other events are acknowledged so Paystack doesn't keep retrying them.
    return Response.json({ received: true });
  }

  try {
    const result = await recordPayment({
      reference: d.reference,
      amountKobo: d.amount,
      notificationId: `charge.success:${d.id ?? d.reference}`,
      raw: event,
    });
    if (result !== "paid" && result !== "already_paid" && result !== "duplicate") {
      console.warn("[paystack] payment not applied:", result, d.reference);
    }
    return Response.json({ received: true, result });
  } catch (err) {
    // 500 makes Paystack retry later, which is safe: the database pays once.
    console.error("[paystack] webhook error", err);
    return new Response("error", { status: 500 });
  }
}
