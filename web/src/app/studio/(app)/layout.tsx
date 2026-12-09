import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Shell } from "@/components/studio/shell/Shell";
import { DEMO_COOKIE, STUDIO_BASE } from "@/lib/studio/constants";
import { getNotifications, getPlan, getStudio } from "@/lib/studio/data";
import { getLive } from "@/lib/studio/live";
import { supabaseEnv } from "@/lib/studio/supabase-server";

export default async function StudioAppLayout({ children }: { children: React.ReactNode }) {
  const live = await getLive();
  // Signed in before creating a studio: finish set-up first.
  if (live && !live.studioId) redirect(`${STUDIO_BASE}/setup/studio`);
  // Not signed in: sign in, unless a demo link was opened (?demo=free|pro|new).
  if (!live && supabaseEnv() && !(await cookies()).has(DEMO_COOKIE)) redirect(`${STUDIO_BASE}/signin`);

  const [studio, plan, notifications] = await Promise.all([getStudio(), getPlan(), getNotifications()]);
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <Shell studio={studio} plan={plan} unread={unread}>
      {children}
    </Shell>
  );
}
