import { SetupCoaches } from "@/components/studio/onboarding/SetupSteps";
import { getStudio } from "@/lib/studio/data";

export default async function SetupCoachesPage() {
  return <SetupCoaches studio={await getStudio()} />;
}
