import { Gauge, CalendarDays, TriangleAlert, Users, Plus } from "lucide-react";
import { CoachesTable } from "@/components/studio/coaches/CoachesTable";
import { PendingInvitations, SharingExplainer } from "@/components/studio/coaches/CoachesBottom";
import { FilterButton } from "@/components/studio/FilterButton";
import { ButtonLink, KpiCard, PageHeader } from "@/components/studio/ui";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { previousMonthLong } from "@/lib/studio/format";
import { getCoaches, getOverview, getPendingInvites, getStudentStats, getStudio } from "@/lib/studio/data";

export default async function CoachesPage() {
  const [studio, coaches, overview, invites, stats] = await Promise.all([
    getStudio(),
    getCoaches(),
    getOverview("month"),
    getPendingInvites(),
    getStudentStats(),
  ]);
  const sharing = coaches.filter((c) => c.sharing === "shares_details").length;
  const prev = overview ? previousMonthLong(overview.month) : "";

  return (
    <>
      <PageHeader
        title="Coaches"
        sub="Who teaches at your studio, how their students are doing, and what each one shares."
        actions={
          <>
            <FilterButton />
            <ButtonLink href="#invite" variant="gold" icon={<Plus size={18} aria-hidden />}>
              Invite a coach
            </ButtonLink>
          </>
        }
      />

      <section className="grid grid-cols-4 gap-4" aria-label="Coaches at a glance">
        <KpiCard
          icon={Users}
          label="Coaches"
          value={coaches.length}
          foot={`${sharing} share · ${coaches.length - sharing} private`}
          href={`${STUDIO_BASE}/settings#privacy`}
          hrefLabel="Open privacy settings"
        />
        <KpiCard
          icon={CalendarDays}
          label="Lessons"
          value={overview?.lesson_count ?? null}
          delta={overview?.lesson_delta ? { value: overview.lesson_delta, label: `vs ${prev}` } : null}
          href="#coaches"
          hrefLabel="Open coach list"
        />
        <KpiCard
          icon={Gauge}
          label="Avg readiness"
          value={overview?.readiness ?? null}
          unit="%"
          delta={overview?.readiness_delta_pts ? { value: overview.readiness_delta_pts, suffix: " pts", label: `vs ${prev}` } : null}
          href={`${STUDIO_BASE}/students`}
          hrefLabel="Open students"
        />
        <KpiCard
          icon={TriangleAlert}
          label="Students behind"
          value={stats.behind}
          unit={`of ${stats.total}`}
          foot="Readiness under 60%"
          href={`${STUDIO_BASE}/students?status=behind`}
          hrefLabel="Open students who are behind"
        />
      </section>

      <CoachesTable coaches={coaches} month={studio.month} asOf={studio.as_of} />

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <SharingExplainer coaches={coaches} />
        <PendingInvitations invites={invites} code={studio.code} asOf={studio.as_of} />
      </div>
    </>
  );
}
