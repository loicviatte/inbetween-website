import { Breadcrumb, PageHeader } from "@/components/studio/ui";
import { EventsManager } from "@/components/studio/competitions/EventsManager";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { getCompetitionEntries, getCompetitionEvents, getStudents, getStudio } from "@/lib/studio/data";
import type { NamedStudentRow } from "@/lib/studio/types";

// Competitions are entered by the studio: events, the couples entered, and who made a final.
export default async function CompetitionEventsPage() {
  const [studio, events, students] = await Promise.all([getStudio(), getCompetitionEvents(), getStudents()]);
  const entries = Object.fromEntries(
    await Promise.all(events.map(async (e) => [e.id, (await getCompetitionEntries(e.id)) ?? []] as const)),
  );
  // Only students of coaches who share details can be entered by name.
  const named = students
    .filter((s): s is NamedStudentRow => s.kind === "named")
    .filter((s, i, all) => all.findIndex((x) => x.id === s.id) === i)
    .map((s) => ({ id: s.id, full_name: s.full_name, coach_name: s.coach_name }))
    .sort((a, b) => a.full_name.localeCompare(b.full_name));
  const privateCount = students.filter((s) => s.kind === "private_group").length;

  return (
    <>
      <Breadcrumb parent="Competitions" href={`${STUDIO_BASE}/competitions`} current="Events and entries" />
      <PageHeader
        title="Events and entries"
        sub="Add the competitions your couples dance, enter them, and note who made a final afterwards."
      />
      <EventsManager events={events} entries={entries} students={named} privateCoaches={privateCount} asOf={studio.as_of} />
    </>
  );
}
