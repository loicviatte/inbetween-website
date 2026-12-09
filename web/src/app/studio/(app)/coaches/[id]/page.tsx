import { notFound } from "next/navigation";
import { CoachDetailView } from "@/components/studio/coaches/CoachDetailView";
import { CoachPrivateView } from "@/components/studio/coaches/CoachPrivateView";
import { getCoach, getPlan, getStudio } from "@/lib/studio/data";

// A coach's page: full detail if the coach shares, totals only if private.
export default async function CoachPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [studio, plan, coach] = await Promise.all([getStudio(), getPlan(), getCoach(id)]);
  if (!coach) notFound();

  if (coach.sharing === "private") {
    return <CoachPrivateView coach={coach} month={studio.month} asOf={studio.as_of} studioName={studio.name} />;
  }
  return (
    <CoachDetailView
      coach={coach}
      month={studio.month}
      asOf={studio.as_of}
      studioName={studio.name}
      isPro={plan.tier === "studio_pro"}
    />
  );
}
