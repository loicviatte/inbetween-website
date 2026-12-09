import { SetupPlan } from "@/components/studio/onboarding/SetupSteps";
import { getOnboarding, getStudio } from "@/lib/studio/data";

export default async function SetupPlanPage() {
  const [studio, onboarding] = await Promise.all([getStudio(), getOnboarding()]);
  return <SetupPlan studio={studio} lessonsNeeded={onboarding?.lessons_needed ?? 3} />;
}
