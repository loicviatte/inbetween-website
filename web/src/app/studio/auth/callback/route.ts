// The link in the confirmation email lands here: trade the code for a session,
// then continue to set-up (or wherever `next` points, inside /studio only).

import { NextResponse, type NextRequest } from "next/server";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { studioSupabase } from "@/lib/studio/supabase-server";

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const code = url.searchParams.get("code");
  const wanted = url.searchParams.get("next") ?? "";
  const next = wanted.startsWith(`${STUDIO_BASE}/`) && !wanted.startsWith("//") ? wanted : `${STUDIO_BASE}/setup/studio`;

  const sb = await studioSupabase();
  if (code && sb) {
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }
  return NextResponse.redirect(new URL(`${STUDIO_BASE}/signin`, url.origin));
}
