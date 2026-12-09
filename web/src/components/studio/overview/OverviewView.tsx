// The Overview of an established studio (DST-Overview).

import Link from "next/link";
import { STUDIO_BASE, STUDIO_GOAL_PCT } from "@/lib/studio/constants";
import { monthLong, monthRange, previousMonthLong, studioShortName } from "@/lib/studio/format";
import type { Overview, Studio } from "@/lib/studio/types";
import { ArcGauge } from "../charts/ArcGauge";
import { LineChart } from "../charts/LineChart";
import { CornerArrow, DeltaChip, PageHeader, ProBadge } from "../ui";
import { AskCard } from "./AskCard";
import { HeatmapCard } from "./HeatmapCard";
import { OverviewActions } from "./OverviewActions";


function SmallKpi({
  href,
  label,
  value,
  meta,
}: {
  href: string;
  label: string;
  value: string;
  meta: React.ReactNode;
}) {
  return (
    <Link href={href} className="s-card flex min-h-0 flex-1 flex-col" style={{ padding: "14px 14px 16px 22px" }}>
      <span className="flex items-center justify-between gap-2">
        <span className="text-[15px] text-[var(--s-text-3)]">{label}</span>
        <CornerArrow />
      </span>
      <span className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2.5 gap-y-1">
        <span className="text-[34px] font-medium leading-9 text-white tabular-nums">{value}</span>
        <span className="flex flex-wrap items-center justify-end gap-2 text-[13.5px] text-[var(--s-text-3)]">{meta}</span>
      </span>
    </Link>
  );
}

export function OverviewView({
  studio,
  overview,
  isPro,
  suggestions,
}: {
  studio: Studio;
  overview: Overview;
  isPro: boolean;
  suggestions: string[];
}) {
  const o = overview;
  const prev = previousMonthLong(o.month);
  const first = o.trend[0];
  const last = o.trend[o.trend.length - 1];
  const sinceFirst = first?.value !== null && last?.value !== null && first && last ? last.value! - first.value! : null;
  const correctionsPct = o.corrections_given > 0 ? Math.round((o.corrections_fixed / o.corrections_given) * 100) : 0;
  const deltaLabel =
    o.readiness_delta_pts === null
      ? ""
      : `, ${o.readiness_delta_pts >= 0 ? "up" : "down"} ${Math.abs(o.readiness_delta_pts)} pts vs ${prev}`;

  return (
    <>
      <PageHeader
        title="Your studio this month"
        sub={`How ${studioShortName(studio.name)} students are progressing in ${monthLong(o.month)}`}
        actions={<OverviewActions />}
      />

      <div className="grid h-[330px] gap-4" style={{ gridTemplateColumns: "minmax(0,380fr) minmax(0,284fr) minmax(0,438fr)" }}>
        {/* Hero: studio readiness */}
        <Link
          href={`${STUDIO_BASE}/students`}
          className="s-card s-card--warm flex flex-col items-center overflow-hidden"
          style={{ padding: 0 }}
          aria-label={o.readiness === null ? "Studio readiness: not enough students yet" : `Studio readiness ${o.readiness} percent${deltaLabel}`}
        >
          <div className="mt-3.5 w-full">
            <ArcGauge value={o.readiness ?? 0} id="ov-gauge" />
          </div>
          <span className="absolute inset-x-0 top-24 flex flex-col items-center">
            <span className="relative inline-block -translate-x-0.5">
              <span className="s-num text-[76px] leading-[78px] tracking-[-3px] text-white">{o.readiness ?? "—"}</span>
              {o.readiness !== null ? <span className="absolute left-full top-2 ml-1.5 text-[24px] text-[var(--s-text-2)]">%</span> : null}
            </span>
            <span className="mt-1.5 text-[16px] leading-[22px] text-[var(--s-text-3)]">studio readiness</span>
            {o.readiness_delta_pts ? (
              <span className="mt-4 flex items-center gap-2">
                <DeltaChip value={o.readiness_delta_pts} suffix=" pts" />
                <span className="text-[13.5px] text-[var(--s-text-3)]">vs {prev}</span>
              </span>
            ) : null}
          </span>
          <span className="absolute right-4 top-4">
            <CornerArrow />
          </span>
        </Link>

        {/* Three small KPIs */}
        <div className="flex min-h-0 flex-col gap-3">
          <SmallKpi
            href={`${STUDIO_BASE}/students`}
            label="Students behind"
            value={String(o.students_behind)}
            meta={
              <>
                of {o.students_total} · {o.students_to_follow_up} to follow up
                {isPro ? null : <ProBadge />}
              </>
            }
          />
          <SmallKpi
            href={`${STUDIO_BASE}/coaches`}
            label="Lessons"
            value={String(o.lesson_count)}
            meta={
              <>
                <DeltaChip value={o.lesson_delta} />
                vs {prev}
              </>
            }
          />
          <SmallKpi
            href={`${STUDIO_BASE}/students`}
            label="Corrections fixed"
            value={String(o.corrections_fixed)}
            meta={`${correctionsPct}% of ${o.corrections_given} given`}
          />
        </div>

        <HeatmapCard heatmap={o.heatmap} month={o.month} />
      </div>

      <div className="grid min-h-[444px] flex-1 gap-4" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(320px,380px)" }}>
        <section className="s-card flex min-h-0 flex-col" style={{ padding: "20px 22px 20px 24px" }} aria-labelledby="ov-trend">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="ov-trend" className="s-card-title" style={{ fontSize: 17 }}>
              Readiness trend
            </h2>
            <span className="flex flex-wrap items-center gap-4 text-[13.5px] text-[var(--s-text-3)]">
              <span className="flex items-center gap-1.5">
                <span className="w-4 border-t border-dashed border-white/70" aria-hidden />
                Studio goal {STUDIO_GOAL_PCT}%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-sm bg-[var(--s-gold)]" aria-hidden />
                Readiness
              </span>
              {first && last ? <span>{monthRange(first.month, last.month)}</span> : null}
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
            <span className="flex items-baseline gap-1">
              <span className="text-[34px] font-medium leading-9 text-white">{o.readiness}</span>
              <span className="text-[16px] text-[var(--s-text-3)]">%</span>
            </span>
            <DeltaChip value={sinceFirst} suffix=" pts" />
            {first ? (
              <span className="text-[13.5px] text-[var(--s-text-3)]">
                since {monthLong(first.month)} · average of all {o.students_total} students
              </span>
            ) : null}
          </div>
          <div className="mt-3.5">
            <LineChart
              label={
                first && last
                  ? `Readiness from ${first.value}% in ${monthLong(first.month)} to ${last.value}% in ${monthLong(last.month)}, studio goal ${STUDIO_GOAL_PCT}%`
                  : "Readiness trend"
              }
              series={[{ id: "studio", label: "Readiness", tone: "gold", points: o.trend }]}
              refLine={{ value: STUDIO_GOAL_PCT, label: `Studio goal ${STUDIO_GOAL_PCT}%` }}
            />
          </div>
        </section>

        <AskCard suggestions={suggestions} isPro={isPro} />
      </div>
    </>
  );
}
