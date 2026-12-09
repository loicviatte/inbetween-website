// Who is looking at the dashboard. Server only.
//
// - Signed in and member of a studio → live data from Supabase.
// - Signed in without a studio yet → set-up (studio_create).
// - Not signed in → the demo (mock data, ?demo=free|pro|new).

import { cache } from "react";
import { cookies } from "next/headers";
import { studioSupabase, type StudioSupabase } from "./supabase-server";

/** Picks one studio when the person runs several (account menu). */
export const ACTIVE_STUDIO_COOKIE = "studio_active";

export interface LiveSession {
  sb: StudioSupabase;
  userId: string;
  email: string;
  /** Null until the person has created or joined a studio. */
  studioId: string | null;
  role: "owner" | "manager" | "admin" | null;
  studios: { id: string; name: string; role: "owner" | "manager" | "admin" }[];
}

export const getLive = cache(async (): Promise<LiveSession | null> => {
  const sb = await studioSupabase();
  if (!sb) return null;
  const { data: auth } = await sb.auth.getUser();
  const user = auth?.user;
  if (!user) return null;

  const { data, error } = await sb.rpc("studio_my_studios");
  if (error) throw new Error(`studio_my_studios: ${error.message}`);
  const studios = (data ?? []) as LiveSession["studios"];
  const wanted = (await cookies()).get(ACTIVE_STUDIO_COOKIE)?.value;
  const active = studios.find((s) => s.id === wanted) ?? studios[0] ?? null;

  return {
    sb,
    userId: user.id,
    email: user.email ?? "",
    studioId: active?.id ?? null,
    role: active?.role ?? null,
    studios,
  };
});

/** Calls a studio_dashboard_* function; throws with the function's name on error. */
export async function rpc<T>(live: LiveSession, fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await live.sb.rpc(fn, args);
  if (error) throw new Error(`${fn}: ${error.message}`);
  return data as T;
}
