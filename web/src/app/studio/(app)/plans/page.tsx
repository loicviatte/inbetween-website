import { PlansView } from "@/components/studio/plans/PlansView";
import { getCoaches, getCompetitions, getInsights, getOverview, getPlan, getStudentStats, getStudio } from "@/lib/studio/data";

export default async function PlansPage() {
  const [studio, plan, coaches, overview, stats, next, comps] = await Promise.all([
    getStudio(),
    getPlan(),
    getCoaches(),
    getOverview("month"),
    getStudentStats(),
    getInsights("next"),
    getCompetitions(),
  ]);
  const count = (rows: typeof next.people.no_practice) => rows.reduce((n, r) => n + (r.kind === "named" ? 1 : r.count), 0);
  return (
    <PlansView
      studio={studio}
      plan={plan}
      coaches={coaches}
      counts={{
        coaches: coaches.length,
        students: stats.total,
        lessons: overview?.lesson_count ?? 0,
        classThemes: next.classes.filter((c) => c.next_class !== null).length,
        toFollowUp: count(next.people.no_practice) + count(next.people.corrections_returning) + count(next.people.fewer_lessons),
        couples: comps?.next_event.couples_entered ?? 0,
        nextEvent: comps?.next_event.name ?? "",
      }}
    />
  );
}
