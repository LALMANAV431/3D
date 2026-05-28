import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

const PROTECTED_PREFIXES = ["/dashboard", "/create", "/analytics"];

/**
 * Refreshes the Supabase auth cookie on each navigation and gates
 * authenticated routes. If env vars are missing, the middleware becomes
 * a no-op so local previews still work.
 */
export async function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  const isProtected = PROTECTED_PREFIXES.some((p) => url.pathname.startsWith(p));

  const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supaKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supaUrl || !supaKey) return NextResponse.next();

  const res = NextResponse.next();
  const supabase = createServerClient(supaUrl, supaKey, {
    cookies: {
      get: (name) => req.cookies.get(name)?.value,
      set: (name: string, value: string, options: CookieOptions) => {
        res.cookies.set({ name, value, ...options });
      },
      remove: (name: string, options: CookieOptions) => {
        res.cookies.set({ name, value: "", ...options });
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isProtected && !user) {
    const redirectUrl = new URL("/login", req.url);
    redirectUrl.searchParams.set("next", url.pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return res;
}

export const config = {
  // Skip Next internals, static files, and the public viewer.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|tour|api/health|.*\\..*).*)"],
};
