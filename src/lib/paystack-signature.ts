import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Paystack signs every notification with HMAC-SHA512 of the raw body using
// the secret key. Anything without a matching signature is ignored.
export function isValidPaystackSignature(rawBody: string, signature: string | null): boolean {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key || !signature) return false;
  const expected = createHmac("sha512", key).update(rawBody).digest("hex");
  const a = Buffer.from(expected, "hex");
  const b = Buffer.from(signature, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
