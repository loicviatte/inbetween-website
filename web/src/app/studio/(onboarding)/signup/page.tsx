import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignupView } from "@/components/studio/onboarding/SignupView";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { getLive } from "@/lib/studio/live";
import { supabaseEnv } from "@/lib/studio/supabase-server";

export const metadata: Metadata = { title: "Create your studio account · InBetween Studio" };

export default async function SignupPage() {
  const live = await getLive();
  if (live) redirect(live.studioId ? STUDIO_BASE : `${STUDIO_BASE}/setup/studio`);
  return <SignupView live={supabaseEnv() !== null} />;
}
