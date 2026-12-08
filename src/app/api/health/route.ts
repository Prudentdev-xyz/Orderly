import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import {
  isSupabaseConfigured,
  supabasePublishableKey,
  supabaseUrl,
} from "@/lib/supabase/env";

// GET /api/health: is the app up, and can it reach the database?
// Reads published stores with the public key, which also proves the
// Data API grants and row-level security are in place.
export async function GET() {
  await connection();

  if (!isSupabaseConfigured) {
    return Response.json({ app: "ok", database: "not configured" });
  }

  const supabase = createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false },
  });
  const { count, error } = await supabase
    .from("stores")
    .select("id", { count: "exact", head: true });

  if (error) {
    return Response.json(
      { app: "ok", database: "error", message: error.message },
      { status: 503 },
    );
  }

  return Response.json({ app: "ok", database: "ok", publishedStores: count });
}
