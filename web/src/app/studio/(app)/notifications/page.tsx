import { NotificationsView } from "@/components/studio/notifications/NotificationsView";
import { getNotificationPrefs, getNotifications, getPlan, getStudio } from "@/lib/studio/data";

export default async function NotificationsPage() {
  const [studio, plan, items, prefs] = await Promise.all([getStudio(), getPlan(), getNotifications(), getNotificationPrefs()]);
  return <NotificationsView items={items} prefs={prefs} asOf={studio.as_of} isPro={plan.tier === "studio_pro"} />;
}
