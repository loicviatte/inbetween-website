import { SettingsView } from "@/components/studio/settings/SettingsView";
import { getCoaches, getNotificationPrefs, getPlan, getStudio } from "@/lib/studio/data";

export default async function SettingsPage() {
  const [studio, plan, coaches, prefs] = await Promise.all([getStudio(), getPlan(), getCoaches(), getNotificationPrefs()]);
  return <SettingsView studio={studio} plan={plan} coaches={coaches} prefs={prefs} />;
}
