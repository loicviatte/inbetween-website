import { Trophy } from "lucide-react";
import { AddEventButton, CompetitionsView } from "@/components/studio/competitions/CompetitionsView";
import { EmptyState, PageHeader } from "@/components/studio/ui";
import { getCompetitions, getDemoScenario, getPlan, getStudio } from "@/lib/studio/data";

export default async function CompetitionsPage() {
  const [studio, data, scenario, plan] = await Promise.all([getStudio(), getCompetitions(), getDemoScenario(), getPlan()]);
  if (!data && scenario === "new") {
    // A new studio has no events yet.
    return (
      <>
        <PageHeader title="Competitions" sub="Upcoming events, how ready entered couples are, and how finals results are moving." />
        <EmptyState
          icon={<Trophy size={18} aria-hidden />}
          title="No events yet"
          body="Add the competitions your couples are entering. You will see who is ready, one focus for each couple, and a reminder before each event."
          action={<AddEventButton variant="gold" />}
        />
      </>
    );
  }
  if (!data) {
    // Live studios: competitions are not in the database yet (phase 3).
    return (
      <>
        <PageHeader title="Competitions" />
        <EmptyState
          icon={<Trophy size={18} aria-hidden />}
          title="Competitions are coming"
          body="Soon you will see which couples are entered, how ready they are and what they worked on before each event."
        />
      </>
    );
  }
  return <CompetitionsView data={data} asOf={studio.as_of} isPro={plan.tier === "studio_pro"} />;
}
