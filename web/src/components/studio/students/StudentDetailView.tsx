"use client";

// One student (DST-StudentDetail). Only reachable for students of a coach who shares.

import { Activity, CalendarDays, Clock, Gauge, Hand, MessageSquare, Sparkles, Target, TrendingUp, Trophy } from "lucide-react";
import Link from "next/link";
import { studioActions } from "@/lib/studio/actions";
import { PRICES, READINESS, STUDIO_BASE, STYLE_LABEL, readinessStatus } from "@/lib/studio/constants";
import {
  dayMonth,
  dayMonthLong,
  firstName,
  formatMoney,
  monthLong,
  monthRange,
  previousMonthLong,
  pronounForms,
} from "@/lib/studio/format";
import type { FocusArea, IsoDate, StudentDetail } from "@/lib/studio/types";
import { LineChart } from "../charts/LineChart";
import { eventWhen } from "../coaches/CompetitionCard";
import { InfoTip } from "../controls";
import { Breadcrumb, Button, CornerArrow, DeltaChip, DetailHeader, KpiCard, MoreLink, Signal, StatusPill } from "../ui";

function CardTitle({ icon: Icon, children, id }: { icon: typeof Gauge; children: React.ReactNode; id: string }) {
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

function FocusState({ f }: { f: FocusArea }) {
  if (f.state === "stalled") return <Signal tone="bad">No progress for {f.weeks ?? 2} weeks</Signal>;
  if (f.state === "improving") return <Signal tone="ok">Improving</Signal>;
  return <Signal tone="mid">Comes back after a break</Signal>;
}

/** "↓ 9 pts since August" from the highest point, or "↑ 13 pts since May" from the start. */
function trendSummary(trend: { month: IsoDate; value: number | null }[]) {
  const pts = trend.filter((t): t is { month: IsoDate; value: number } => t.value !== null);
  if (pts.length < 2) return null;
  const last = pts[pts.length - 1];
  const peak = pts.reduce((a, b) => (b.value >= a.value ? b : a));
  if (peak !== last && last.value < peak.value) return { value: last.value - peak.value, since: peak.month };
  return { value: last.value - pts[0].value, since: pts[0].month };
}

export function StudentDetailView({ student, asOf, month }: { student: StudentDetail; asOf: IsoDate; month: IsoDate }) {
  const s = student;
  const p = pronounForms(s.pronouns);
  const coach = firstName(s.coach_name);
  const who = firstName(s.full_name);
  const status = readinessStatus(s.readiness);
  const prev = previousMonthLong(month);
  const summary = trendSummary(s.trend);
  const t0 = s.trend[0];
  const t1 = s.trend[s.trend.length - 1];
  const daysAgo = s.last_practice_at ? Math.round((Date.parse(asOf.slice(0, 10)) - Date.parse(s.last_practice_at)) / 86_400_000) : null;

  const why =
    s.readiness === null
      ? `${who} has no lesson to work on yet. Numbers appear after ${p.possessive} next lesson with ${coach}.`
      : s.skipped_lessons > 0
      ? `${p.Subject} skipped ${p.possessive} last ${s.skipped_lessons === 1 ? "lesson" : `${s.skipped_lessons} lessons`}. A word from ${coach} usually lands best.`
      : status === "behind"
        ? `${who} is under ${READINESS.on_track_min}% this month. A word from ${coach} usually lands best.`
        : `${who} is ${status === "ready" ? "ready" : "on track"}. A short word of encouragement from ${coach} keeps it going.`;

  return (
    <>
      <Breadcrumb parent="Students" href={`${STUDIO_BASE}/students`} current={s.full_name} />
      <DetailHeader
        name={s.full_name}
        facts={[
          [s.level, STYLE_LABEL[s.style]].filter(Boolean).join(" "),
          <span key="c">
            Coach{" "}
            <Link href={`${STUDIO_BASE}/coaches/${s.coach_id}`} className="font-semibold text-white hover:underline">
              {s.coach_name}
            </Link>
          </span>,
          <StatusPill key="st" status={status} />,
        ]}
      />

      <section className="grid grid-cols-4 gap-4" aria-label={`${s.full_name} at a glance, ${monthLong(month)}`}>
        <KpiCard
          icon={Gauge}
          label="Readiness"
          value={s.readiness}
          unit="%"
          delta={s.readiness_delta_pts ? { value: s.readiness_delta_pts, suffix: " pts", label: `vs ${prev}` } : null}
          href="#student-trend"
          hrefLabel="Open readiness trend"
        />
        <KpiCard icon={CalendarDays} label="Lessons" value={s.lesson_count} foot={`in ${monthLong(month)}`} href={`${STUDIO_BASE}/coaches/${s.coach_id}`} hrefLabel={`Open ${coach}'s page`} />
        <KpiCard
          icon={Activity}
          label="Practice sessions"
          value={s.practice_sessions}
          delta={s.practice_delta ? { value: s.practice_delta, label: `vs ${prev}` } : null}
          href="#student-focus"
          hrefLabel="Open focus areas"
        />
        <KpiCard
          icon={Clock}
          label="Last practice"
          value={daysAgo === null ? null : daysAgo}
          unit={daysAgo === 1 ? "day ago" : "days ago"}
          foot={s.last_practice_at ? dayMonthLong(s.last_practice_at) : "No practice yet"}
          href="#student-focus"
          hrefLabel="Open focus areas"
        />
      </section>

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card" id="student-trend" style={{ padding: 20 }} aria-labelledby="sd-trend">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle icon={TrendingUp} id="sd-trend">
              Readiness trend
            </CardTitle>
            <span className="flex flex-wrap items-center gap-4 text-[13px] text-[var(--s-text-3)]">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 border-t border-dashed border-white/60" aria-hidden />
                Behind under {READINESS.on_track_min}%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-sm bg-[var(--s-gold)]" aria-hidden />
                {s.full_name}
              </span>
              {t0 && t1 ? <span>{monthRange(t0.month, t1.month)}</span> : null}
            </span>
          </div>
          {summary ? (
            <p className="mt-3 flex items-center gap-2 text-[13px] text-[var(--s-text-3)]">
              <DeltaChip value={summary.value} suffix=" pts" tone="signed" />
              since {monthLong(summary.since)}
            </p>
          ) : null}
          <div className="mt-2">
            <LineChart
              label={`Readiness of ${s.full_name}: ${s.trend.map((t) => `${monthLong(t.month)} ${t.value}%`).join(", ")}. Behind means under ${READINESS.on_track_min}%.`}
              series={[{ id: "student", label: s.full_name, tone: "gold", points: s.trend }]}
              yMin={40}
              yMax={70}
              height={270}
              verticalGrid
              highlightLast
              refLine={{ value: READINESS.on_track_min, label: `Behind under ${READINESS.on_track_min}%` }}
            />
          </div>
        </section>

        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="sd-do">
          <CardTitle icon={Hand} id="sd-do">
            What the studio can do
          </CardTitle>
          <p className="mt-3 text-[14px] text-[var(--s-text-2)]">{why}</p>
          <div className="s-block mt-4 flex flex-col items-start gap-3">
            <p className="text-[14px]">Agree a check-in before {p.possessive} next lesson.</p>
            <Button variant="gold" size="sm" icon={<MessageSquare size={15} aria-hidden />} onClick={() => studioActions.messageCoach(s.coach_id)}>
              Talk to {coach}
            </Button>
          </div>
          <div className="mt-3 flex flex-col items-start gap-3 rounded-[22px] border border-white/10 p-4">
            <p className="text-[14px]">
              Practice plans from {coach}&rsquo;s corrections, {formatMoney(PRICES.student_premium_monthly)} a month.
            </p>
            <Button variant="outline" size="sm" icon={<Sparkles size={15} aria-hidden />} onClick={() => studioActions.offerPremium([s.id])}>
              Offer Premium
            </Button>
          </div>
        </section>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card" id="student-focus" style={{ padding: 20 }} aria-labelledby="sd-focus">
          <div className="flex flex-wrap items-center gap-3">
            <CardTitle icon={Target} id="sd-focus">
              Focus areas
            </CardTitle>
            <span className="text-[13px] text-[var(--s-text-3)]">Shared by {coach}</span>
            <InfoTip>{`Topics only, as ${coach} shares them. No lesson notes, recordings or transcripts.`}</InfoTip>
            <span className="ml-auto text-[13px] text-[var(--s-text-3)]">{s.focus_areas.length} active</span>
          </div>
          <ol className="s-rows m-0 mt-2 list-none p-0">
            {s.focus_areas.map((f, i) => (
              <li key={f.id} className="grid items-center gap-4 py-3.5" style={{ gridTemplateColumns: "28px minmax(0,1fr) 110px 220px" }}>
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.08] text-[12.5px] font-medium">{i + 1}</span>
                <span className="s-truncate text-[14.5px]">
                  <span className="font-medium">{f.dance}</span> <span className="text-[var(--s-text-3)]">· {f.topic}</span>
                </span>
                <span className="text-[13px] text-[var(--s-text-3)]">since {dayMonth(f.since)}</span>
                <FocusState f={f} />
              </li>
            ))}
          </ol>
        </section>

        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="sd-comp">
          <div className="flex items-center gap-3">
            <CardTitle icon={Trophy} id="sd-comp">
              Competitions
            </CardTitle>
            <Link href={`${STUDIO_BASE}/competitions`} aria-label="Open competitions" className="ml-auto rounded-full">
              <CornerArrow />
            </Link>
          </div>
          <div className="mt-4 flex flex-col gap-2.5">
            {s.next_event ? (
              <div className="s-block" style={{ padding: "12px 14px" }}>
                <p className="text-[14px] font-medium">
                  {s.entered_next_event ? `Entered for ${s.next_event.name}` : `Not entered for ${s.next_event.name}`}
                </p>
                <p className="text-[12.5px] text-[var(--s-text-3)]">{eventWhen(s.next_event, asOf)}</p>
              </div>
            ) : null}
            {s.next_studio_event ? (
              <div className="s-block" style={{ padding: "12px 14px" }}>
                <p className="text-[14px] font-medium">Next studio event: {s.next_studio_event.name}</p>
                <p className="text-[12.5px] text-[var(--s-text-3)]">
                  {dayMonth(s.next_studio_event.date)} · {coach} decides entries
                </p>
              </div>
            ) : null}
          </div>
          <div className="mt-auto pt-4">
            <MoreLink href={`${STUDIO_BASE}/competitions`}>All competitions</MoreLink>
          </div>
        </section>
      </div>
    </>
  );
}
