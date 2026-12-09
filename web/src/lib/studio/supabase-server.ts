// The studio dashboard's Supabase client: the signed-in owner's session (anon key +
// cookies), never the service role. Every read goes through the studio_dashboard_*
// functions, which check membership and apply each coach's sharing choice.
//
// Server only.

import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { cookies } from "next/headers";

export function supabaseEnv(): { url: string; anonKey: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && anonKey ? { url, anonKey } : null;
}

export async function studioSupabase() {
  const env = supabaseEnv();
  if (!env) return null;
  const store = await cookies();
  return createServerClient(env.url, env.anonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list: { name: string; value: string; options: CookieOptions }[]) => {
        // Server Components cannot write cookies; src/proxy.ts refreshes the session.
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {}
      },
    },
  });
}

export type StudioSupabase = NonNullable<Awaited<ReturnType<typeof studioSupabase>>>;
