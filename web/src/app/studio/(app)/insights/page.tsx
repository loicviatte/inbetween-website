import Link from "next/link";
import { InsightsLocked } from "@/components/studio/insights/InsightsLocked";
import { InsightsMonthView } from "@/components/studio/insights/InsightsMonthView";
import { InsightsNextView } from "@/components/studio/insights/InsightsNextView";
import { ExportButton } from "@/components/studio/ExportButton";
import { Sparkles } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/studio/ui";
import { getLive } from "@/lib/studio/live";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { previousMonthLong } from "@/lib/studio/format";
import { getCoaches, getCompetitions, getInsights, getPlan, getStudio } from "@/lib/studio/data";

// Insights: locked on Studio Free (DST-InsightsLocked), two tabs on Studio Pro.
export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const [studio, plan] = await Promise.all([getStudio(), getPlan()]);

  if (plan.tier !== "studio_pro") {
    const [next, comps, coaches] = await Promise.all([getInsights("next"), getCompetitions(), getCoaches()]);
    const themed = next.classes.filter((c) => c.next_class !== null);
    const count = (rows: typeof next.people.no_practice) => rows.reduce((n, r) => n + (r.kind === "named" ? 1 : r.count), 0);
    return (
      <InsightsLocked
        p={{
          studioName: studio.name,
          month: studio.month,
          classesWithTheme: themed.length,
          studentsHelped: themed.reduce((n, c) => n + c.students, 0),
          toFollowUp: count(next.people.no_practice) + count(next.people.corrections_returning) + count(next.people.fewer_lessons),
          bootcampEvent: comps?.next_event.name ?? "Competition",
          bootcampCouples: comps?.next_event.couples_entered ?? 0,
          sharingCoaches: coaches.filter((c) => c.sharing === "shares_details").length,
          totalCoaches: coaches.length,
        }}
      />
    );
  }

  if (await getLive()) {
    return (
      <ComingSoon
        title="Insights"
        body="Themes for your next group classes, who to follow up with and last month's brief, built from your studio's lessons. We are switching them on for real studios next."
      />
    );
  }

  const tab = sp.tab === "month" ? "month" : "next";
  const tabs = [
    { id: "next", label: "Next classes" },
    { id: "month", label: "This month" },
  ];

  return (
    <>
      <PageHeader title="Insights" actions={<ExportButton view={`insights-${tab}`} />} />
      <nav aria-label="Insights views" className="s-seg s-tabs--lg -mt-2 self-start">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`${STUDIO_BASE}/insights${t.id === "month" ? "?tab=month" : ""}`}
            aria-current={tab === t.id ? "page" : undefined}
            className="s-seg-btn inline-flex items-center no-underline"
            data-on={tab === t.id || undefined}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {tab === "next" ? (
        <InsightsNextView data={await getInsights("next")} isoMonthPrev={previousMonthLong(studio.month).slice(0, 3)} />
      ) : (
        <InsightsMonthView data={await getInsights("month")} asOf={studio.as_of} />
      )}
    </>
  );
}

/** Live studio on Studio Pro: this page is not wired to real data yet. */
function ComingSoon({ title, body }: { title: string; body: string }) {
  return (
    <>
      <PageHeader title={title} />
      <EmptyState icon={<Sparkles size={18} aria-hidden />} title="Coming soon for your studio" body={body} />
    </>
  );
}
