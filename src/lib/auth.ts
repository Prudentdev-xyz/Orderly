import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Data Access Layer for the seller area. Every seller page and action goes
// through these, so the sign-in check lives in one place. The proxy only
// redirects early; these checks are the real gate.

export async function getUserId(): Promise<string | null> {
  const supabase = await createClient();
  // getClaims() verifies the token signature. Never trust getSession() on
  // the server.
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub ?? null;
}

export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  const email = typeof data.claims.email === "string" ? data.claims.email : null;
  return { supabase, userId, email };
}

export type SellerContext = Awaited<ReturnType<typeof requireSeller>>;

// A seller with a finished business profile (seller row and store). Sends a
// new seller to setup once.
export async function requireSeller() {
  const { supabase, userId, email } = await requireUser();
  const [{ data: seller }, { data: store }] = await Promise.all([
    supabase
      .from("sellers")
      .select("id, name, whatsapp_number")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("stores")
      .select(
        "id, name, slug, logo_path, cover_path, theme, about, phone, address, published, delivery_fee_kobo",
      )
      .eq("seller_id", userId)
      .maybeSingle(),
  ]);
  if (!seller || !store) redirect("/app/setup");
  return { supabase, userId, email, seller, store };
}
