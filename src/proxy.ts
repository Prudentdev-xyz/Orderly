import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  isSupabaseConfigured,
  supabasePublishableKey,
  supabaseUrl,
} from "@/lib/supabase/env";

// Refreshes the seller's Supabase session on every request to the signed-in
// areas, because Server Components cannot write cookies.
// Phase 2 adds the redirect to /login for signed-out visitors.
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Before keys are set (first deploy), let every request through.
  if (!isSupabaseConfigured) return supabaseResponse;

  const supabase = createServerClient(supabaseUrl, supabasePublishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
        // Cache headers stop a CDN from caching a response that carries
        // a session and showing it to someone else.
        Object.entries(headers).forEach(([key, value]) =>
          supabaseResponse.headers.set(key, value),
        );
      },
    },
  });

  // Do not run code between createServerClient and getClaims().
  // getClaims() verifies the token signature; never trust getSession() here.
  await supabase.auth.getClaims();

  // Return supabaseResponse as is, so refreshed cookies reach the browser.
  return supabaseResponse;
}

export const config = {
  // Only the seller areas use the session. Store pages (/s), order pages (/o)
  // and the payment webhook do not need it.
  matcher: ["/app/:path*", "/login", "/auth/:path*"],
};
