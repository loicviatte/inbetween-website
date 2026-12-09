import { CompetitionsView } from "@/components/studio/competitions/CompetitionsView";
import { getCompetitions, getStudio } from "@/lib/studio/data";

export default async function CompetitionsPage() {
  const [studio, data] = await Promise.all([getStudio(), getCompetitions()]);
  return <CompetitionsView data={data} asOf={studio.as_of} />;
}
