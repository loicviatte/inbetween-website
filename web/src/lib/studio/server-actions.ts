"use server";

// Server Functions of the studio dashboard: account, studio creation, coach invites,
// profile. They run with the signed-in owner's session (anon key + RLS); the database
// functions check membership. When nobody is signed in they return { demo: true }
// and the caller shows the demo toast.

import { cookies, headers } from "next/headers";
import { getLive, ACTIVE_STUDIO_COOKIE } from "./live";
import { studioSupabase } from "./supabase-server";
import { STUDIO_BASE } from "./constants";

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string } | { demo: true };

const NOT_CONFIGURED: ActionResult = { ok: false, error: "Sign-in is not set up on this site yet." };

async function siteOrigin(): Promise<string> {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL;
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

// ---------------------------------------------------------------- account

export async function signUpOwner(input: { email: string; password: string }): Promise<ActionResult & { confirm?: boolean }> {
  const sb = await studioSupabase();
  if (!sb) return NOT_CONFIGURED;
  const { data, error } = await sb.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // public.users.role: a studio owner is neither a coach nor a dancer.
      data: { role: "studio_owner" },
      emailRedirectTo: `${await siteOrigin()}${STUDIO_BASE}/auth/callback?next=${encodeURIComponent(`${STUDIO_BASE}/setup/studio`)}`,
    },
  });
  if (error) return { ok: false, error: error.message };
  // No session: the project asks for email confirmation first.
  return { ok: true, confirm: !data.session };
}

export async function signInOwner(input: { email: string; password: string }): Promise<ActionResult> {
  const sb = await studioSupabase();
  if (!sb) return NOT_CONFIGURED;
  const { error } = await sb.auth.signInWithPassword({ email: input.email.trim(), password: input.password });
  if (error) return { ok: false, error: "That email and password do not match." };
  return { ok: true };
}

export async function signOutOwner(): Promise<ActionResult> {
  const sb = await studioSupabase();
  if (!sb) return { demo: true };
  await sb.auth.signOut();
  (await cookies()).delete(ACTIVE_STUDIO_COOKIE);
  return { ok: true };
}

export async function switchStudio(studioId: string): Promise<ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (!live.studios.some((s) => s.id === studioId)) return { ok: false, error: "Studio not found." };
  (await cookies()).set(ACTIVE_STUDIO_COOKIE, studioId, { path: STUDIO_BASE, sameSite: "lax", httpOnly: true, secure: true });
  return { ok: true };
}

// ---------------------------------------------------------------- studio

const STYLE_FROM_LABEL: Record<string, string> = { Latin: "latin", Ballroom: "ballroom", "10-dance": "ten_dance" };

/** Set-up step 1. Labels such as "Latin" become styles; the rest ("Juniors"…) class tags. */
export async function createStudio(input: { name: string; city: string; tags: string[] }): Promise<ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (live.studioId) {
    // Already has one: set-up step 1 edits it instead.
    return saveStudioProfile({ name: input.name, city: input.city, ...splitTags(input.tags) });
  }
  const { styles, class_tags } = splitTags(input.tags);
  const { data, error } = await live.sb.rpc("studio_create", {
    p_name: input.name,
    p_city: input.city,
    p_address: null,
    p_styles: styles,
    p_class_tags: class_tags,
  });
  if (error) return { ok: false, error: error.message };
  (await cookies()).set(ACTIVE_STUDIO_COOKIE, (data as { id: string }).id, {
    path: STUDIO_BASE, sameSite: "lax", httpOnly: true, secure: true,
  });
  return { ok: true };
}

function splitTags(tags: string[]): { styles: string[]; class_tags: string[] } {
  return {
    styles: tags.map((t) => STYLE_FROM_LABEL[t]).filter(Boolean),
    class_tags: tags.filter((t) => !STYLE_FROM_LABEL[t]),
  };
}

export async function saveStudioProfile(patch: {
  name?: string;
  city?: string;
  address?: string;
  styles?: string[];
  class_tags?: string[];
  avg_spend_per_student_gbp?: number | null;
  privacy_reviewed?: boolean;
}): Promise<ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (!live.studioId) return { ok: false, error: "Create your studio first." };
  const { error } = await live.sb.rpc("studio_update_profile", { p_studio: live.studioId, p_patch: patch });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: "Saved" };
}

// ---------------------------------------------------------------- coaches

/** Stores the invitations. The email to the coach is sent in phase 2. */
export async function inviteCoaches(emails: string[]): Promise<ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (!live.studioId) return { ok: false, error: "Create your studio first." };
  const list = [...new Set(emails.map((e) => e.trim().toLowerCase()).filter(Boolean))];
  for (const email of list) {
    const { error } = await live.sb.rpc("studio_invite_coach", { p_studio: live.studioId, p_email: email });
    if (error) return { ok: false, error: `${email}: ${error.message}` };
  }
  return {
    ok: true,
    message: list.length === 1 ? "Invitation saved. Ask the coach to pick your studio in the app: Settings, Dance studio." : `${list.length} invitations saved`,
  };
}

export async function revokeInvite(inviteId: string): Promise<ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  const { error } = await live.sb.rpc("studio_revoke_invite", { p_invite: inviteId });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: "Invitation withdrawn" };
}
