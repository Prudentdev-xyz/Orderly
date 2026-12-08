import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./env";

// Admin client with the secret key. It bypasses row-level security, so use it
// only on the server for work the browser must never do: creating orders with
// server-computed totals, reading an order by its link token, recording
// payments from the provider's signed notification, and saving payout accounts.
//
// SUPABASE_SECRET_KEY has no NEXT_PUBLIC_ prefix, so Next.js never sends it to
// the browser. The "server-only" import makes the build fail if a Client
// Component ever imports this file.
export function createAdminClient() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  if (!supabaseUrl || !secretKey) {
    throw new Error(
      "Supabase admin client needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY.",
    );
  }

  return createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
