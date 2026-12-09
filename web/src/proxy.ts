import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

// Studio dashboard.
// 1. Demo: ?demo=free|pro|new picks the mock scenario and remembers it in a cookie,
//    so links inside /studio keep the same scenario.
// 2. Live: refreshes the owner's Supabase session (Server Components cannot write
//    cookies, so an expired access token is renewed here, before the page renders).
// Keep these two values in sync with src/lib/studio/constants.ts.
const DEMO_COOKIE = "studio_demo";
const SCENARIOS = ["free", "pro", "new"];
// ?spend=unset shows the studio without an average spend per student (DST-InsightsNoSpend).
const SPEND_COOKIE = "studio_demo_spend";
const SPENDS = ["set", "unset"];

export async function proxy(request: NextRequest) {
  const demo = request.nextUrl.searchParams.get("demo");
  const spend = request.nextUrl.searchParams.get("spend");
  const set: [string, string][] = [];
  if (demo && SCENARIOS.includes(demo)) set.push([DEMO_COOKIE, demo]);
  if (spend && SPENDS.includes(spend)) set.push([SPEND_COOKIE, spend]);

  // Make this very request render with the new values...
  for (const [k, v] of set) request.cookies.set(k, v);
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && anonKey) {
    const sb = createServerClient(url, anonKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
          for (const { name, value } of list) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
        },
      },
    });
    await sb.auth.getUser();
  }

  // ...and remember the demo values for the next ones.
  for (const [k, v] of set) response.cookies.set({ name: k, value: v, path: "/studio", sameSite: "lax" });
  return response;
}

export const config = {
  matcher: ["/studio", "/studio/:path*"],
};
