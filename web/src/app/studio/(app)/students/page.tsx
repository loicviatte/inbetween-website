import { CircleCheck, Clock, GraduationCap, TriangleAlert } from "lucide-react";
import { ExportButton } from "@/components/studio/ExportButton";
import { StudentsList } from "@/components/studio/students/StudentsList";
import { KpiCard, PageHeader } from "@/components/studio/ui";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { getCoaches, getStudents, getStudentStats, getStudio } from "@/lib/studio/data";
import type { ReadinessStatus } from "@/lib/studio/types";

const STATUSES: ReadinessStatus[] = ["ready", "on_track", "behind"];

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{ coach?: string; status?: string }>;
}) {
  const sp = await searchParams;
  const [studio, students, coaches, stats] = await Promise.all([getStudio(), getStudents(), getCoaches(), getStudentStats()]);
  const status = STATUSES.includes(sp.status as ReadinessStatus) ? (sp.status as ReadinessStatus) : "all";

  return (
    <>
      <PageHeader
        title="Students"
        sub="Every student across your coaches, with who needs attention before the next lesson."
        actions={<ExportButton view="students" />}
      />
      <section className="grid grid-cols-4 gap-4" aria-label="Students at a glance">
        <KpiCard
          icon={GraduationCap}
          label="Students"
          value={stats.total}
          foot={`${stats.named} named · ${stats.private} private`}
          href={`${STUDIO_BASE}/students`}
          hrefLabel="Show all students"
        />
        <KpiCard icon={CircleCheck} label="Ready" value={stats.ready} foot="70% and above" href={`${STUDIO_BASE}/students?status=ready`} hrefLabel="Show ready students" />
        <KpiCard icon={Clock} label="On track" value={stats.on_track} foot="60–69%" href={`${STUDIO_BASE}/students?status=on_track`} hrefLabel="Show students on track" />
        <KpiCard icon={TriangleAlert} label="Behind" value={stats.behind} foot="Under 60%" href={`${STUDIO_BASE}/students?status=behind`} hrefLabel="Show students who are behind" />
      </section>
      <StudentsList
        key={`${sp.coach ?? ""}-${status}`}
        students={students}
        coaches={coaches}
        asOf={studio.as_of}
        initialCoach={sp.coach ?? null}
        initialStatus={status}
      />
    </>
  );
}
