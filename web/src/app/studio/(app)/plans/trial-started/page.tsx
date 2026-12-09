import { TrialStartedView } from "@/components/studio/plans/TrialStartedView";
import { getCoaches, getInsights, getStudio } from "@/lib/studio/data";

export default async function TrialStartedPage() {
  const [studio, coaches, next, month] = await Promise.all([getStudio(), getCoaches(), getInsights("next"), getInsights("month")]);
  const count = (rows: typeof next.people.no_practice) => rows.reduce((n, r) => n + (r.kind === "named" ? 1 : r.count), 0);
  return (
    <TrialStartedView
      studio={studio}
      coaches={coaches}
      classThemes={next.classes.filter((c) => c.next_class !== null).length}
      toFollowUp={count(next.people.no_practice) + count(next.people.corrections_returning) + count(next.people.fewer_lessons)}
      nextBrief={month.next_brief_on}
    />
  );
}
