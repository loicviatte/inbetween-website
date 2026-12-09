import { Trophy } from "lucide-react";
import { CompetitionsView } from "@/components/studio/competitions/CompetitionsView";
import { EmptyState, PageHeader } from "@/components/studio/ui";
import { getCompetitions, getStudio } from "@/lib/studio/data";

export default async function CompetitionsPage() {
  const [studio, data] = await Promise.all([getStudio(), getCompetitions()]);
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
  return <CompetitionsView data={data} asOf={studio.as_of} />;
}
