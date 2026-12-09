import { Trophy } from "lucide-react";
import { AddEventButton, CompetitionsView } from "@/components/studio/competitions/CompetitionsView";
import { ButtonLink, EmptyState, PageHeader } from "@/components/studio/ui";
import { STUDIO_BASE } from "@/lib/studio/constants";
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
    // No upcoming event yet (live studio, or every event is in the past).
    return (
      <>
        <PageHeader
          title="Competitions"
          actions={
            <ButtonLink href={`${STUDIO_BASE}/competitions/events`} variant="outline">
              Events and entries
            </ButtonLink>
          }
        />
        <EmptyState
          icon={<Trophy size={18} aria-hidden />}
          title="No upcoming event"
          body="Add the next competition your couples are entering. You will see who is ready, one focus for each couple, and a reminder before the event."
          action={<AddEventButton variant="gold" />}
        />
      </>
    );
  }
  return <CompetitionsView data={data} asOf={studio.as_of} isPro={plan.tier === "studio_pro"} />;
}
