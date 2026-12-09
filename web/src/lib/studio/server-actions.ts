"use server";

// Server Functions of the studio dashboard: account, studio creation, coach invites,
// profile. They run with the signed-in owner's session (anon key + RLS); the database
// functions check membership. When nobody is signed in they return { demo: true }
// and the caller shows the demo toast.

import { cookies, headers } from "next/headers";
import { getLive, ACTIVE_STUDIO_COOKIE } from "./live";
import { studioSupabase, supabaseEnv } from "./supabase-server";
import type { ChatMessage } from "./types";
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
  group_class_price_gbp?: number | null;
  privacy_reviewed?: boolean;
}): Promise<ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (!live.studioId) return { ok: false, error: "Create your studio first." };
  const { group_class_price_gbp: price, ...profile } = patch;
  const { error } = await live.sb.rpc("studio_update_profile", { p_studio: live.studioId, p_patch: profile });
  if (error) return { ok: false, error: error.message };
  if (price !== undefined) {
    const { error: e2 } = await live.sb.rpc("studio_set_group_class_price", { p_studio: live.studioId, p_price: price });
    if (e2) return { ok: false, error: e2.message };
  }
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

// ---------------------------------------------------------------- competitions (entered by the studio)

async function studioOrDemo(): Promise<{ live: NonNullable<Awaited<ReturnType<typeof getLive>>> & { studioId: string } } | ActionResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (!live.studioId) return { ok: false, error: "Create your studio first." };
  return { live: live as NonNullable<typeof live> & { studioId: string } };
}

export async function addCompetition(input: { name: string; date: string }): Promise<ActionResult> {
  const s = await studioOrDemo();
  if (!("live" in s)) return s;
  const name = input.name.trim();
  if (name.length < 2) return { ok: false, error: "Give the event a name." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) return { ok: false, error: "Pick the event's date." };
  const { error } = await s.live.sb.rpc("studio_add_competition", { p_studio: s.live.studioId, p_name: name, p_date: input.date });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: "Event added" };
}

export async function deleteCompetition(eventId: string): Promise<ActionResult> {
  const s = await studioOrDemo();
  if (!("live" in s)) return s;
  const { error } = await s.live.sb.rpc("studio_delete_competition", { p_studio: s.live.studioId, p_competition: eventId });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: "Event removed" };
}

export async function enterCouple(input: { eventId: string; studentA: string; studentB: string | null; category: string }): Promise<ActionResult> {
  const s = await studioOrDemo();
  if (!("live" in s)) return s;
  const { error } = await s.live.sb.rpc("studio_enter_couple", {
    p_studio: s.live.studioId,
    p_competition: input.eventId,
    p_student_a: input.studentA,
    p_student_b: input.studentB,
    p_category: input.category.trim(),
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: "Entered" };
}

export async function removeEntry(entryId: string): Promise<ActionResult> {
  const s = await studioOrDemo();
  if (!("live" in s)) return s;
  const { error } = await s.live.sb.rpc("studio_remove_entry", { p_studio: s.live.studioId, p_entry: entryId });
  if (error) return { ok: false, error: error.message };
  return { ok: true, message: "Entry removed" };
}

export async function setEntryResult(entryId: string, reachedFinal: boolean | null): Promise<ActionResult> {
  const s = await studioOrDemo();
  if (!("live" in s)) return s;
  const { error } = await s.live.sb.rpc("studio_set_entry_result", { p_studio: s.live.studioId, p_entry: entryId, p_reached_final: reachedFinal });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// ---------------------------------------------------------------- Ask InBetween

export type AskResult = { ok: true; chatId: string; message: ChatMessage } | { ok: false; error: string } | { demo: true };

/** Sends the question to the studio-ask function with the member's session (Studio Pro). */
export async function askStudio(input: { question: string; chatId: string | null }): Promise<AskResult> {
  const live = await getLive();
  if (!live) return { demo: true };
  if (!live.studioId) return { ok: false, error: "Create your studio first." };
  const env = supabaseEnv();
  const { data } = await live.sb.auth.getSession();
  const token = data.session?.access_token;
  if (!env || !token) return { ok: false, error: "Sign in again to ask a question." };
  try {
    const res = await fetch(`${env.url}/functions/v1/studio-ask`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, apikey: env.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ studio_id: live.studioId, question: input.question.slice(0, 500), chat_id: input.chatId }),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => ({}))) as { chat_id?: string; message?: ChatMessage; error?: string };
    if (!res.ok || !body.chat_id || !body.message) return { ok: false, error: body.error ?? "Ask InBetween could not answer just now." };
    return { ok: true, chatId: body.chat_id, message: body.message };
  } catch {
    return { ok: false, error: "Ask InBetween could not answer just now. Check your connection." };
  }
}
