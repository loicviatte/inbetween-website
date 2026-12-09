"use client";

// Coach page for a coach who shares details (DST-CoachDetail).

import {
  CalendarDays,
  CircleCheck,
  Gauge,
  GraduationCap,
  Lock,
  MessageSquare,
  Repeat,
  TrendingUp,
  Users,
} from "lucide-react";
import { studioActions } from "@/lib/studio/actions";
import { STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { coachStyleLine, dayMonth, firstName, monthLong, monthRange, monthYear, pronounForms, previousMonthLong, studioShortName } from "@/lib/studio/format";
import type { IsoDate, NamedStudentRow, SharingCoachDetail } from "@/lib/studio/types";
import { LineChart } from "../charts/LineChart";
import { InfoTip } from "../controls";
import { DataTable, type Column } from "../DataTable";
import {
  Avatar,
  Breadcrumb,
  Button,
  ButtonLink,
  DeltaChip,
  DetailHeader,
  KpiCard,
  MoreLink,
  ProBadge,
  ReadinessBar,
  SharingTag,
} from "../ui";
import { CompetitionCard } from "./CompetitionCard";

function CardTitle({ icon: Icon, children, id }: { icon: typeof Users; children: React.ReactNode; id: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className="s-icon-badge">
        <Icon size={14} aria-hidden />
      </span>
      <h2 id={id} className="s-card-title" style={{ fontSize: 15 }}>
        {children}
      </h2>
    </span>
  );
}

export function CoachDetailView({
  coach,
  month,
  asOf,
  studioName,
  isPro,
}: {
  coach: SharingCoachDetail;
  month: IsoDate;
  asOf: IsoDate;
  studioName: string;
  isPro: boolean;
}) {
  const c = coach;
  const first = firstName(c.full_name);
  const p = pronounForms(c.pronouns);
  const prev = previousMonthLong(month);
  const fixedPct = c.corrections_given ? Math.round((c.corrections_fixed / c.corrections_given) * 100) : 0;
  const t0 = c.trend[0];
  const t1 = c.trend[c.trend.length - 1];
  const sinceFirst = t0?.value != null && t1?.value != null ? t1.value - t0.value : null;
  const maxTimes = Math.max(1, ...c.most_corrected.map((t) => t.times));
  const lowestFirst = [...c.students].sort((a, b) => (a.readiness ?? 101) - (b.readiness ?? 101));

  const columns: Column<NamedStudentRow>[] = [
    {
      id: "student",
      header: "Student",
      cell: (s) => (
        <span className="flex min-w-0 items-center gap-3">
          <Avatar name={s.full_name} size={36} />
          <span className="flex min-w-0 flex-col">
            <span className="s-cell-name s-truncate">{s.full_name}</span>
            <span className="s-truncate text-[12.5px] text-[var(--s-text-3)]">{s.level ?? "—"}</span>
          </span>
        </span>
      ),
    },
    { id: "readiness", header: "Readiness", width: "250px", cell: (s) => <ReadinessBar value={s.readiness} showStatus /> },
    { id: "lessons", header: `Lessons in ${monthLong(month).slice(0, 3)}`, width: "118px", align: "right", cell: (s) => s.lesson_count },
    {
      id: "last",
      header: "Last lesson",
      width: "100px",
      align: "right",
      muted: true,
      cell: (s) => (s.last_lesson_at ? dayMonth(s.last_lesson_at) : "—"),
    },
  ];

  return (
    <>
      <Breadcrumb parent="Coaches" href={`${STUDIO_BASE}/coaches`} current={c.full_name} />
      <DetailHeader
        name={c.full_name}
        facts={[
          coachStyleLine(
            c.styles.map((s) => STYLE_LABEL[s]),
            c.focus_group,
          ),
          `Coach at ${studioShortName(studioName)} since ${monthYear(c.coach_since)}`,
          <SharingTag key="s" sharing="shares_details" />,
        ]}
        actions={
          <>
            <Button variant="gold" icon={<MessageSquare size={17} aria-hidden />} onClick={() => studioActions.messageCoach(c.id)}>
              Message
            </Button>
            <ButtonLink href={`${STUDIO_BASE}/students?coach=${c.id}`} variant="dark" icon={<Users size={17} aria-hidden />}>
              Open in Students
            </ButtonLink>
          </>
        }
      />

      <section className="grid grid-cols-4 gap-4" aria-label={`${c.full_name} at a glance, ${monthLong(month)}`}>
        <KpiCard
          icon={Users}
          label="Students"
          value={c.student_count}
          foot={`${c.behind_count} behind · ${c.ready_count} ready`}
          href="#coach-students"
          hrefLabel={`Open ${first}'s students`}
        />
        <KpiCard
          icon={CalendarDays}
          label="Lessons"
          value={c.lesson_count}
          delta={c.lesson_delta ? { value: c.lesson_delta, label: `vs ${prev}` } : null}
          href="#coach-students"
          hrefLabel="Open lessons per student"
        />
        <KpiCard
          icon={Gauge}
          label="Avg readiness"
          value={c.avg_readiness}
          unit="%"
          delta={c.readiness_delta_pts ? { value: c.readiness_delta_pts, suffix: " pts", label: `studio ${c.studio_readiness}%` } : null}
          foot={c.readiness_delta_pts ? null : `studio ${c.studio_readiness}%`}
          href="#coach-trend"
          hrefLabel="Open readiness trend"
        />
        <KpiCard
          icon={CircleCheck}
          label="Corrections fixed"
          value={c.corrections_fixed}
          unit={`of ${c.corrections_given}`}
          foot={`${fixedPct}% fixed · studio ${c.studio_corrections_pct}%`}
          href="#coach-corrected"
          hrefLabel="Open most corrected"
        />
      </section>

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card" id="coach-trend" style={{ padding: 20 }} aria-labelledby="ct-trend">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle icon={TrendingUp} id="ct-trend">
              Readiness trend
            </CardTitle>
            <span className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--s-text-3)]">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 border-t border-dashed border-white/60" aria-hidden />
                Studio average
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-sm bg-[var(--s-gold)]" aria-hidden />
                {first}
              </span>
              {t0 && t1 ? <span>{monthRange(t0.month, t1.month)}</span> : null}
            </span>
          </div>
          {sinceFirst ? (
            <p className="mt-3 flex items-center gap-2 text-[13px] text-[var(--s-text-3)]">
              <DeltaChip value={sinceFirst} suffix=" pts" tone="signed" />
              since {t0 ? monthLong(t0.month) : ""}
            </p>
          ) : null}
          <div className="mt-2">
            <LineChart
              label={`Average readiness of ${first}'s students: ${c.trend.map((t) => `${monthLong(t.month)} ${t.value}%`).join(", ")}. Studio average: ${c.studio_trend.map((t) => `${monthLong(t.month)} ${t.value}%`).join(", ")}.`}
              series={[
                { id: "coach", label: first, tone: "gold", points: c.trend },
                { id: "studio", label: "Studio", tone: "muted", points: c.studio_trend },
              ]}
              yMin={40}
              yMax={80}
              height={250}
              verticalGrid
              highlightLast
            />
          </div>
        </section>

        <section className="s-card" id="coach-corrected" style={{ padding: 20 }} aria-labelledby="ct-corr">
          <div className="flex items-center justify-between gap-3">
            <CardTitle icon={Repeat} id="ct-corr">
              Most corrected
            </CardTitle>
            <span className="text-[13px] text-[var(--s-text-3)]">{monthLong(month)}</span>
          </div>
          <ul className="s-rows m-0 mt-2 list-none p-0">
            {c.most_corrected.map((t, i) => (
              <li key={`${t.dance}-${t.topic}`} className="flex flex-col gap-[7px] py-[11px]">
                <span className="flex items-baseline gap-2 text-[13.5px]">
                  <span className="min-w-0 flex-1">
                    <span className="font-medium">{t.dance}</span>{" "}
                    <span className="text-[var(--s-text-3)]">· {t.topic}</span>
                  </span>
                  <span className="whitespace-nowrap text-[12.5px] tabular-nums text-[var(--s-text-3)]">
                    {t.times}× · {t.students} students
                  </span>
                </span>
                <span className="block h-1.5 overflow-hidden rounded bg-white/[0.06]" aria-hidden>
                  <span
                    className="block h-full rounded"
                    style={{ width: `${(t.times / maxTimes) * 100}%`, background: i === 0 ? "var(--s-gold)" : "rgba(255,255,255,0.14)" }}
                  />
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card" id="coach-students" style={{ padding: "20px 24px 14px" }} aria-labelledby="ct-students">
          <div className="mb-2 flex flex-wrap items-center gap-3">
            <CardTitle icon={GraduationCap} id="ct-students">
              {p.Possessive} students
            </CardTitle>
            <span className="text-[13px] text-[var(--s-text-3)]">Lowest readiness first</span>
            <InfoTip>
              {`Behind means readiness under 60%. Shown because ${first} shares details; the studio never sees lesson audio or transcripts.`}
            </InfoTip>
            <span className="ml-auto text-[13px] text-[var(--s-text-3)]">
              {Math.min(6, c.students.length)} of {c.students.length} shown
            </span>
          </div>
          <DataTable
            caption={`${first}'s students, lowest readiness first`}
            columns={columns}
            rows={lowestFirst}
            rowKey={(s) => s.id}
            limit={6}
            rowHref={(s) => `${STUDIO_BASE}/students/${s.id}`}
            rowLinkLabel={(s) => `Open ${s.full_name}`}
            footer={() => (
              <div className="s-table-foot justify-end">
                <MoreLink href={`${STUDIO_BASE}/students?coach=${c.id}`}>See all {c.students.length} in Students</MoreLink>
              </div>
            )}
          />
        </section>

        <div className="flex flex-col gap-4">
          <CompetitionCard
            event={c.next_event}
            asOf={asOf}
            meta={`${c.entries.length} ${c.entries.length === 1 ? "couple" : "couples"} entered`}
          >
            {c.entries.length ? (
              <ul className="s-rows m-0 list-none p-0">
                {c.entries.map((e) => (
                  <li key={e.id} className="flex flex-col gap-1.5 py-3">
                    <span className="flex items-center gap-3">
                      <Avatar name={e.couple.split(" & ")[0]} size={36} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="s-truncate text-[14.5px] font-medium">{e.couple}</span>
                        <span className="text-[13px] text-[var(--s-text-3)]">{e.category}</span>
                      </span>
                      <ReadinessBar value={e.readiness} compact />
                    </span>
                    <span className="pl-12 text-[13px] text-[var(--s-text-2)]">Focus: {e.focus}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[13.5px] text-[var(--s-text-3)]">No couples entered yet.</p>
            )}
          </CompetitionCard>

          <section className="s-card" style={{ padding: 20 }} aria-labelledby="ct-repeat">
            <div className="flex items-center justify-between gap-3">
              <CardTitle icon={isPro ? Repeat : Lock} id="ct-repeat">
                Repeat corrections
              </CardTitle>
              {isPro ? null : <ProBadge />}
            </div>
            <p className="mt-3 text-[14px] text-[var(--s-text-2)]">
              Corrections that keep coming back, and which of {first}&rsquo;s students are drifting.
            </p>
            <div className="mt-3">
              <MoreLink href={`${STUDIO_BASE}/insights`}>{isPro ? "Open in Insights" : "See what Pro adds"}</MoreLink>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
