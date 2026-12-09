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
import { getInsights, getInsightsLockedPreview, getPlan, getStudio } from "@/lib/studio/data";

// Insights: locked on Studio Free (DST-InsightsLocked), two tabs on Studio Pro.
export default async function InsightsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const sp = await searchParams;
  const [studio, plan] = await Promise.all([getStudio(), getPlan()]);

  if (plan.tier !== "studio_pro") {
    const pv = await getInsightsLockedPreview();
    return (
      <InsightsLocked
        p={{
          studioName: studio.name,
          month: studio.month,
          classesWithTheme: pv.classes_with_theme,
          studentsHelped: pv.students_helped,
          toFollowUp: pv.to_follow_up,
          bootcampEvent: pv.bootcamp_event ?? "Competition",
          bootcampCouples: pv.bootcamp_couples,
          sharingCoaches: pv.sharing_coaches,
          totalCoaches: pv.total_coaches,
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
