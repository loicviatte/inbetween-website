import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Studio dashboard demo: ?demo=free|pro|new picks the mock scenario and remembers it
// in a cookie, so links inside /studio keep the same scenario.
// Keep these two values in sync with src/lib/studio/constants.ts.
const DEMO_COOKIE = "studio_demo";
const SCENARIOS = ["free", "pro", "new"];
// ?spend=unset shows the studio without an average spend per student (DST-InsightsNoSpend).
const SPEND_COOKIE = "studio_demo_spend";
const SPENDS = ["set", "unset"];

export function proxy(request: NextRequest) {
  const demo = request.nextUrl.searchParams.get("demo");
  const spend = request.nextUrl.searchParams.get("spend");
  const set: [string, string][] = [];
  if (demo && SCENARIOS.includes(demo)) set.push([DEMO_COOKIE, demo]);
  if (spend && SPENDS.includes(spend)) set.push([SPEND_COOKIE, spend]);
  if (set.length === 0) return NextResponse.next();

  // Make this very request render with the new values...
  for (const [k, v] of set) request.cookies.set(k, v);
  const response = NextResponse.next({ request: { headers: request.headers } });
  // ...and remember them for the next ones.
  for (const [k, v] of set) response.cookies.set({ name: k, value: v, path: "/studio", sameSite: "lax" });
  return response;
}

export const config = {
  matcher: ["/studio", "/studio/:path*"],
};
