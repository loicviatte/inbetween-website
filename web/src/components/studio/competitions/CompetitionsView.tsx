"use client";

// Competitions (DST-Competitions). A private coach's couples are counted only.

import {
  ArrowDownUp,
  ArrowRight,
  CalendarDays,
  Clock,
  Lock,
  Plus,
  TrendingUp,
  TriangleAlert,
  Trophy,
  Users,
} from "lucide-react";
import { useState } from "react";
import { studioActions } from "@/lib/studio/actions";
import { ALERT_DAYS_BEFORE, COMPETITIONS_EXTRAS_PRO_ONLY, READINESS, STUDIO_BASE, STUDIO_GOAL_PCT, readinessStatus } from "@/lib/studio/constants";
import { dayMonth, daysUntil, firstName, monthShort, ordinal, weekdayDayMonth } from "@/lib/studio/format";
import type { CompetitionRow, Competitions, IsoDate, StudentResult, StudentResults } from "@/lib/studio/types";
import { LineChart } from "../charts/LineChart";
import { InfoTip, Select } from "../controls";
import { DataTable, type Column, type SortState } from "../DataTable";
import { Avatar, Button, ButtonLink, KpiCard, MoreLink, PageHeader, ReadinessBar, StatusPill, ProBadge } from "../ui";
import { FilterButton } from "../FilterButton";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type SortKey = "readiness" | "couple" | "coach";
const SORTS: { value: SortKey; label: string; sort: SortState }[] = [
  { value: "readiness", label: "Readiness", sort: { id: "readiness", dir: "desc" } },
  { value: "couple", label: "Couple", sort: { id: "couple", dir: "asc" } },
  { value: "coach", label: "Coach", sort: { id: "coach", dir: "asc" } },
];

export function CompetitionsView({ data, asOf, isPro }: { data: Competitions; asOf: IsoDate; isPro: boolean }) {
  /** Alerts and revision plans behind Pro, when the product flag says so. */
  const extrasLocked = COMPETITIONS_EXTRAS_PRO_ONLY && !isPro;
  const [sort, setSort] = useState<SortState>(SORTS[0].sort);
  const ev = data.next_event;
  const named = data.rows.filter((r): r is Extract<CompetitionRow, { kind: "named" }> => r.kind === "named");
  const privateCount = data.rows.reduce((n, r) => n + (r.kind === "private_group" ? r.count : 0), 0);
  const below = named.filter((r) => r.readiness < READINESS.on_track_min);
  const belowByCoach = Object.entries(
    below.reduce<Record<string, number>>((acc, r) => ({ ...acc, [firstName(r.coach_name)]: (acc[firstName(r.coach_name)] ?? 0) + 1 }), {}),
  );
  const behindCoaches = [...new Map(below.map((r) => [r.coach_id, firstName(r.coach_name)])).entries()];
  const finals = data.finals.map((f) => ({ ...f, pct: Math.round((f.finalists / f.entered) * 100) }));
  const lastF = finals[finals.length - 1];
  const prevF = finals[finals.length - 2];

  const columns: Column<CompetitionRow>[] = [
    {
      id: "couple",
      header: "Couple",
      width: "32%",
      sortValue: (r) => (r.kind === "named" ? r.couple : null),
      cell: (r) =>
        r.kind === "named" ? (
          <span className="flex min-w-0 items-center gap-3.5">
            <Avatar name={r.couple.split(" & ")[0]} size={40} />
            <span className="flex min-w-0 flex-col">
              <span className="s-cell-name s-truncate">{r.couple}</span>
              <span className="s-cell-sub s-truncate">{r.category}</span>
            </span>
          </span>
        ) : (
          <span className="flex min-w-0 items-center gap-3.5">
            <Avatar name={null} size={40} />
            <span className="flex min-w-0 flex-col">
              <span className="s-cell-name">
                {r.count} {r.count === 1 ? "couple" : "couples"}
              </span>
              <span className="s-cell-sub">Private coach, counted only</span>
            </span>
          </span>
        ),
    },
    {
      id: "coach",
      header: "Coach",
      width: "12%",
      muted: true,
      sortValue: (r) => (r.kind === "named" ? r.coach_name : null),
      cell: (r) => (r.kind === "named" ? firstName(r.coach_name) : "—"),
    },
    {
      id: "readiness",
      header: "Readiness",
      width: "30%",
      sortValue: (r) => (r.kind === "named" ? r.readiness : null),
      cell: (r) =>
        r.kind === "named" ? (
          <span className="inline-flex items-center gap-2">
            <ReadinessBar value={r.readiness} />
            {readinessStatus(r.readiness) !== "ready" ? <StatusPill status={readinessStatus(r.readiness)} /> : null}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-[var(--s-text-3)]">
            <Lock size={13} aria-hidden /> Private
            <InfoTip label="About this couple">This couple&apos;s coach keeps lesson details private. Readiness and focus stay with the coach.</InfoTip>
          </span>
        ),
    },
    {
      id: "focus",
      header: "Focus before the event",
      width: "26%",
      cell: (r) => (r.kind === "named" ? <span className="s-truncate block">{cap(r.focus)}</span> : <span className="s-muted">—</span>),
    },
  ];

  return (
    <>
      <PageHeader
        title="Competitions"
        sub="Upcoming events, how ready entered couples are, and how finals results are moving."
        actions={
          <>
            <FilterButton />
            <ButtonLink href={`${STUDIO_BASE}/competitions/events`} variant="outline">
              Events and entries
            </ButtonLink>
            <AddEventButton />
          </>
        }
      />

      <section className="grid grid-cols-4 gap-4" aria-label="Competitions at a glance">
        <KpiCard
          icon={CalendarDays}
          label="Next event"
          value={daysUntil(ev.date, asOf)}
          unit="days"
          foot={`${ev.name}, ${dayMonth(ev.date)} · ${data.alert_open ? "alert open" : "alert not open yet"}`}
          href="#coming-up"
          hrefLabel="Open upcoming events"
        />
        <KpiCard
          icon={Users}
          label="Couples entered"
          value={ev.couples_entered}
          foot={`${named.length} by name, ${privateCount} with a private coach`}
          href="#who-ready"
          hrefLabel="Open entered couples"
        />
        <KpiCard
          icon={TriangleAlert}
          label={`Below ${READINESS.on_track_min}%`}
          value={below.length}
          foot={belowByCoach.map(([c, n]) => `${n} with ${c}`).join(", ") || "None"}
          href="#who-ready"
          hrefLabel="Open entered couples"
        />
        <KpiCard
          icon={Trophy}
          label="Finals rate"
          value={lastF?.pct ?? null}
          unit="%"
          delta={lastF && prevF ? { value: lastF.pct - prevF.pct, suffix: " pts", label: `${lastF.event}, ${lastF.finalists} of ${lastF.entered}` } : null}
          href="#finals"
          hrefLabel="Open finals results"
        />
      </section>

      <section className="s-card" id="who-ready" style={{ padding: "20px 24px 16px" }} aria-labelledby="cp-ready">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <span className="s-icon-badge">
            <Users size={14} aria-hidden />
          </span>
          <h2 id="cp-ready" className="s-card-title" style={{ fontSize: 16 }}>
            Who is ready for the {ev.name}?
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">One focus each before {dayMonth(ev.date)}</span>
          <span className="ml-auto flex items-center gap-2">
            <InfoTip label="How readiness is shown">
              {`Signal bars: 70% or more is ready, 60 to 69% on track, below 60% behind. Couples of a coach who keeps lesson details private are counts only.`}
            </InfoTip>
            <Select
              label="Sort by"
              variant="pill"
              align="end"
              icon={<ArrowDownUp size={15} aria-hidden />}
              value={SORTS.find((s) => s.sort.id === sort.id)?.value ?? "readiness"}
              onChange={(v) => setSort(SORTS.find((s) => s.value === v)!.sort)}
              options={SORTS.map((s) => ({ value: s.value, label: `Sort by: ${s.label}` }))}
            />
          </span>
        </div>
        <DataTable
          caption={`Couples entered for the ${ev.name}`}
          columns={columns}
          rows={data.rows}
          rowKey={(r) => (r.kind === "named" ? r.id : `private-${r.coach_id}`)}
          sort={sort}
          onSortChange={setSort}
          pinBottom={(r) => r.kind === "private_group"}
          footer={() => (
            <div className="s-table-foot">
              <span className="inline-flex items-center gap-2">
                <MoreLink href={`${STUDIO_BASE}/plans`}>Premium revision plans for students</MoreLink>
                {extrasLocked ? <ProBadge /> : null}
              </span>
              {behindCoaches.length ? (
                <button type="button" className="s-link" onClick={() => behindCoaches.forEach(([id]) => studioActions.messageCoach(id))}>
                  Ask {behindCoaches.map(([, n]) => n).join(" and ")} about the couples behind <ArrowRight size={14} aria-hidden />
                </button>
              ) : null}
            </div>
          )}
        />
      </section>

      {data.results?.rows.length ? <ResultsByStudent results={data.results} /> : null}

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card flex flex-col" id="finals" style={{ padding: 20 }} aria-labelledby="cp-finals">
          <div className="flex flex-wrap items-center gap-3">
            <span className="s-icon-badge">
              <TrendingUp size={14} aria-hidden />
            </span>
            <h2 id="cp-finals" className="s-card-title" style={{ fontSize: 15 }}>
              Are finals results improving?
            </h2>
            <span className="text-[13px] text-[var(--s-text-3)]">Couples reaching a final, out of those entered</span>
            <span className="ml-auto flex items-center gap-4 text-[13px] text-[var(--s-text-3)]">
              <span className="flex items-center gap-1.5">
                <span className="w-3.5 border-t border-dashed border-white/60" aria-hidden /> Goal {STUDIO_GOAL_PCT}%
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-0.5 w-3.5 rounded-sm bg-[var(--s-gold)]" aria-hidden /> Finals rate
              </span>
            </span>
          </div>
          <div className="mt-3">
            <LineChart
              label={`Finals rate: ${finals.map((f) => `${f.event} ${f.pct}% (${f.finalists} of ${f.entered})`).join(", ")}`}
              series={[{ id: "finals", label: "Finals rate", tone: "gold", points: finals.map((f, i) => ({ month: `2026-0${i + 1}-01`, value: f.pct })) }]}
              labels={finals.map((f) => `${f.event} · ${f.pct}%`)}
              titles={finals.map((f) => f.event)}
              yMin={0}
              yMax={80}
              yStep={20}
              height={260}
              verticalGrid
              highlightLast
              refLine={{ value: STUDIO_GOAL_PCT, label: `Goal ${STUDIO_GOAL_PCT}%` }}
            />
          </div>
          {lastF ? (
            <p className="mt-auto flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5 text-[13.5px] text-[var(--s-text-3)]">
              Worked most before {lastF.event}
              {data.worked_most.map((w) => (
                <span key={w} className="rounded-full border border-white/15 px-3 py-1 text-[13px] text-white">
                  {w}
                </span>
              ))}
              <InfoTip label="About this pattern">
                The two corrections entered couples worked most in the 30 days before the event, across sharing coaches. A pattern to watch, not proof.
              </InfoTip>
            </p>
          ) : null}
        </section>

        <section className="s-card flex flex-col" id="coming-up" style={{ padding: 20 }} aria-labelledby="cp-coming">
          <div className="flex items-center gap-3">
            <span className="s-icon-badge">
              <CalendarDays size={14} aria-hidden />
            </span>
            <h2 id="cp-coming" className="s-card-title flex-1" style={{ fontSize: 15 }}>
              What&rsquo;s coming up?
            </h2>
            <span className="text-[13px] text-[var(--s-text-3)]">Next 3 months</span>
            <InfoTip label="About upcoming events">
              {`Entries so far. Readiness appears when each alert opens, ${ALERT_DAYS_BEFORE} days before the event.`}
            </InfoTip>
          </div>
          <ul className="s-rows m-0 mt-3 list-none p-0">
            {data.upcoming.map((u) => {
              const days = daysUntil(u.date, asOf);
              const alertOpen = days <= ALERT_DAYS_BEFORE;
              const opens = new Date(u.date);
              opens.setUTCDate(opens.getUTCDate() - ALERT_DAYS_BEFORE);
              return (
                <li key={u.id} className="flex items-center gap-4 py-3.5">
                  <span className="flex h-14 w-12 flex-none flex-col items-center justify-center rounded-[14px] bg-white text-black">
                    <span className="text-[18px] font-semibold leading-none">{new Date(u.date).getUTCDate()}</span>
                    <span className="text-[12px]">{monthShort(u.date)}</span>
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[14.5px] font-medium">{u.name}</span>
                    <span className="text-[13px] text-[var(--s-text-3)]">
                      In {days} days · {u.couples_entered} couples{u.entries_final ? "" : " so far"}
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1.5 text-[13px] text-[var(--s-text-2)]">
                      <Clock size={13} aria-hidden /> {alertOpen ? "Alert open" : `Alert opens ${dayMonth(opens.toISOString())}`}
                      {extrasLocked ? <ProBadge /> : null}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className="mt-auto flex min-h-11 items-center justify-center gap-2 rounded-[18px] border border-dashed border-white/25 text-[14px] font-medium hover:bg-white/[0.04]"
            onClick={() => studioActions.addCompetition({ name: "", date: "" })}
          >
            <Plus size={16} aria-hidden /> Add an event
          </button>
        </section>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- results by student

type ResultSortKey = "entered" | "place" | "couple" | "coach";
const RESULT_SORTS: { value: ResultSortKey; label: string; sort: SortState | null }[] = [
  { value: "entered", label: "As entered", sort: null },
  { value: "place", label: "Place", sort: { id: "place", dir: "asc" } },
  { value: "couple", label: "Couple", sort: { id: "couple", dir: "asc" } },
  { value: "coach", label: "Coach", sort: { id: "coach", dir: "asc" } },
];

/**
 * Results by student (CP-ST-Results): the last competition with a result, every
 * student by name (also when the coach keeps lessons private). Place, round, and
 * whether judges' marks were added; a dancer's feelings and words never reach the studio.
 */
function ResultsByStudent({ results }: { results: StudentResults }) {
  const [sort, setSort] = useState<SortState | null>(null);
  const columns: Column<StudentResult>[] = [
    {
      id: "couple",
      header: "Couple",
      width: "32%",
      sortValue: (r) => r.couple,
      cell: (r) => (
        <span className="flex min-w-0 items-center gap-3.5">
          <Avatar name={r.couple.split(" & ")[0]} size={40} />
          <span className="flex min-w-0 flex-col">
            <span className="s-cell-name s-truncate">{r.couple}</span>
            <span className="s-cell-sub s-truncate">{r.category}</span>
          </span>
        </span>
      ),
    },
    {
      id: "coach",
      header: "Coach",
      width: "19%",
      muted: true,
      sortValue: (r) => r.coach_name,
      cell: (r) => (
        <span className="s-truncate block">
          {firstName(r.coach_name)}
          {r.coach_private ? " · private" : ""}
        </span>
      ),
    },
    {
      id: "place",
      header: "Place and round",
      width: "31%",
      sortValue: (r) => r.place,
      cell: (r) => (
        <span className="inline-flex flex-wrap items-baseline gap-x-2.5">
          {r.place ? <span className="text-[14.5px] font-semibold text-white">{ordinal(r.place)}</span> : null}
          {r.place && r.of ? <span className="text-[13px] text-[var(--s-text-3)]">of {r.of}</span> : null}
          <span className="text-[14px] text-[var(--s-text-2)]">{r.round}</span>
        </span>
      ),
    },
    {
      id: "marks",
      header: "Judges\u2019 marks",
      width: "18%",
      cell: (r) =>
        r.marks_added ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-white">
            Marks added <ArrowRight size={14} aria-hidden />
          </span>
        ) : (
          <span className="text-[var(--s-text-2)]">Not added yet</span>
        ),
    },
  ];
  return (
    <section className="s-card" id="results" style={{ padding: "20px 24px 16px" }} aria-labelledby="cp-results">
      <div className="mb-2 flex flex-wrap items-center gap-3">
        <span className="s-icon-badge">
          <Users size={14} aria-hidden />
        </span>
        <h2 id="cp-results" className="s-card-title" style={{ fontSize: 16 }}>
          Results by student
        </h2>
        <span className="text-[13px] text-[var(--s-text-3)]">
          {results.event} · {weekdayDayMonth(results.date)} · place, round reached and marks, as each dancer entered them
        </span>
        <span className="ml-auto flex items-center gap-2">
          <Select
            label="Sort by"
            variant="pill"
            align="end"
            icon={<ArrowDownUp size={15} aria-hidden />}
            value={RESULT_SORTS.find((s) => s.sort?.id === sort?.id && s.sort?.dir === sort?.dir)?.value ?? "entered"}
            onChange={(v) => setSort(RESULT_SORTS.find((s) => s.value === v)!.sort)}
            options={RESULT_SORTS.map((s) => ({ value: s.value, label: `Sort by: ${s.label}` }))}
          />
        </span>
      </div>
      <DataTable
        caption={`Results by student at the ${results.event}`}
        columns={columns}
        rows={results.rows}
        rowKey={(r) => r.id}
        sort={sort}
        onSortChange={setSort}
        footer={() => (
          <div className="s-table-foot">
            <span>Competition results are shown by name for every student, also when the coach keeps lessons private. Dancers cannot hide a result.</span>
            <MoreLink href={`${STUDIO_BASE}/competitions/events`}>Earlier competitions</MoreLink>
          </div>
        )}
      />
    </section>
  );
}

/** "Add an event": opens the events page at its form. Also used by the empty states. */
export function AddEventButton({ variant = "dark" }: { variant?: "dark" | "gold" }) {
  return (
    <Button variant={variant} iconAfter={<Plus size={18} aria-hidden />} onClick={() => studioActions.addCompetition({ name: "", date: "" })}>
      Add an event
    </Button>
  );
}
