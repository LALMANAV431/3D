import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * Server-side Supabase client (RSC, API routes, server actions).
 * Uses Next.js cookies() to read/write the auth session.
 */
export function createClient() {
  const cookieStore = cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value;
        },
        set(name: string, value: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value, ...options });
          } catch {
            // Called from a Server Component — ignore (middleware refreshes).
          }
        },
        remove(name: string, options: CookieOptions) {
          try {
            cookieStore.set({ name, value: "", ...options });
          } catch {
            // Called from a Server Component — ignore.
          }
        },
      },
    },
  );
}

/**
 * Service-role client for privileged backend operations
 * (webhooks, admin tasks). Never expose to the browser.
 */
export function createServiceClient() {
  const { createClient: createAdminClient } =
    // dynamic require keeps service-role usage out of client bundles
    require("@supabase/supabase-js") as typeof import("@supabase/supabase-js");

  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}
