import { Shell } from "@/components/studio/shell/Shell";
import { getNotifications, getPlan, getStudio } from "@/lib/studio/data";

export default async function StudioAppLayout({ children }: { children: React.ReactNode }) {
  const [studio, plan, notifications] = await Promise.all([getStudio(), getPlan(), getNotifications()]);
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <Shell studio={studio} plan={plan} unread={unread}>
      {children}
    </Shell>
  );
}
