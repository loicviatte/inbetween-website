"use client";

// Coach page for a coach who keeps lesson details private (DST-CoachPrivate).
// Built from PrivateCoachDetail only: numbers, never people, never dates or topics.

import { Activity, CalendarDays, Check, Gauge, Lock, MessageSquare, Send, Shield, TriangleAlert, Users } from "lucide-react";
import { studioActions } from "@/lib/studio/actions";
import { STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { coachStyleLine, firstName, monthLong, monthYear, pronounForms, previousMonthLong, studioShortName } from "@/lib/studio/format";
import type { IsoDate, PrivateCoachDetail } from "@/lib/studio/types";
import { Breadcrumb, Button, ButtonLink, DetailHeader, KpiCard, MoreLink, SharingTag } from "../ui";
import { CompetitionCard, eventWhen } from "./CompetitionCard";

const COUNTED = ["Students", "Lessons per month", "Average readiness", "How many are behind", "Competition entries"];
const KEPT = [
  "Student names or initials",
  "Readiness per student",
  "Corrections and focus areas",
  "Lesson dates and weekly rhythm",
  "Lesson audio or transcripts, ever",
];

export function CoachPrivateView({
  coach,
  month,
  asOf,
  studioName,
}: {
  coach: PrivateCoachDetail;
  month: IsoDate;
  asOf: IsoDate;
  studioName: string;
}) {
  const c = coach;
  const first = firstName(c.full_name);
  const p = pronounForms(c.pronouns);
  const prev = previousMonthLong(month);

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
          <SharingTag key="s" sharing="private" />,
        ]}
        actions={
          <>
            <Button variant="gold" icon={<MessageSquare size={17} aria-hidden />} onClick={() => studioActions.messageCoach(c.id)}>
              Message
            </Button>
            <ButtonLink href={`${STUDIO_BASE}/settings#privacy`} variant="dark" icon={<Shield size={17} aria-hidden />}>
              Privacy rules
            </ButtonLink>
          </>
        }
      />

      <section className="grid grid-cols-4 gap-4" aria-label={`${c.full_name} at a glance, ${monthLong(month)}, totals only`}>
        <KpiCard icon={Users} label="Students" value={c.student_count} foot="totals only" href={`${STUDIO_BASE}/students?coach=${c.id}`} hrefLabel="Open in Students" />
        <KpiCard
          icon={CalendarDays}
          label="Lessons"
          value={c.lesson_count}
          delta={c.lesson_delta ? { value: c.lesson_delta, label: `vs ${prev}` } : null}
          href={`${STUDIO_BASE}/coaches`}
          hrefLabel="Open all coaches"
        />
        <KpiCard
          icon={Gauge}
          label="Avg readiness"
          value={c.avg_readiness}
          unit="%"
          foot={`studio ${c.studio_readiness}%`}
          href={`${STUDIO_BASE}`}
          hrefLabel="Open the studio overview"
        />
        <KpiCard
          icon={TriangleAlert}
          label="Behind"
          value={c.behind_count}
          unit={`of ${c.student_count}`}
          foot="counted, not named"
          href={`${STUDIO_BASE}/students?status=behind`}
          hrefLabel="Open students who are behind"
        />
      </section>

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="cp-private">
          <div className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Lock size={14} aria-hidden />
            </span>
            <h2 id="cp-private" className="s-card-title" style={{ fontSize: 15 }}>
              {first} keeps lesson details private
            </h2>
          </div>
          <p className="mt-4 text-[14px] text-[var(--s-text-2)]">
            {p.Possessive} totals count in every studio number. Only the names stay with {p.object}.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="pb-2.5 text-[14px] font-medium">Counted by the studio</p>
              <ul className="s-rows m-0 list-none p-0">
                {COUNTED.map((t) => (
                  <li key={t} className="flex items-center gap-3 py-2.5 text-[14px]">
                    <span className="s-icon-badge" style={{ width: 22, height: 22 }}>
                      <Check size={12} aria-hidden className="text-[var(--s-green)]" />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="pb-2.5 text-[14px] font-medium">What stays with {first}</p>
              <ul className="s-rows m-0 list-none p-0">
                {KEPT.map((t) => (
                  <li key={t} className="flex items-center gap-3 py-2.5 text-[14px]">
                    <span className="s-icon-badge" style={{ width: 22, height: 22 }}>
                      <Lock size={11} aria-hidden />
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="s-block mt-auto flex flex-wrap items-center justify-between gap-4" style={{ marginTop: 20 }}>
            <p className="min-w-0 flex-1 text-[13.5px] text-[var(--s-text-3)]" style={{ minWidth: 260 }}>
              <strong className="font-semibold text-white">{first} decides.</strong> {p.subject === "they" ? "They get" : `${p.Subject} gets`} one request in {p.possessive} app; if{" "}
              {p.subject} says no, nothing changes.
            </p>
            <Button variant="outline" icon={<Send size={15} aria-hidden />} onClick={() => studioActions.requestCoachSharing(c.id)}>
              Ask {first} to share details
            </Button>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <CompetitionCard event={c.next_event} asOf={asOf}>
            {c.couples_entered > 0 ? (
              <div className="flex items-center gap-3 rounded-[18px] border border-dashed border-white/20 bg-black/30 px-4 py-3">
                <Lock size={15} aria-hidden className="flex-none text-[var(--s-text-3)]" />
                <span className="flex flex-col">
                  <span className="text-[14px] font-medium">
                    {c.couples_entered} {c.couples_entered === 1 ? "couple" : "couples"} entered
                  </span>
                  <span className="text-[12.5px] text-[var(--s-text-3)]">Readiness private to coach</span>
                </span>
              </div>
            ) : (
              <p className="text-[13.5px] text-[var(--s-text-3)]">{c.next_event ? `No couples entered for ${eventWhen(c.next_event, asOf)}.` : "No upcoming event."}</p>
            )}
          </CompetitionCard>

          <section className="s-card" style={{ padding: 20 }} aria-labelledby="cp-where">
            <div className="flex items-center gap-3">
              <span className="s-icon-badge">
                <Activity size={14} aria-hidden />
              </span>
              <h2 id="cp-where" className="s-card-title" style={{ fontSize: 15 }}>
                Where {p.possessive} totals count
              </h2>
            </div>
            <ul className="s-rows m-0 mt-3 list-none p-0">
              <li className="flex gap-4 py-2.5 text-[14px]">
                <span className="w-7 flex-none font-medium text-[var(--s-green)]">In</span>
                Studio readiness, students behind, lessons
              </li>
              <li className="flex gap-4 py-2.5 text-[14px]">
                <span className="w-7 flex-none font-medium text-[var(--s-text-3)]">Out</span>
                Corrections, class ideas, at-risk names
              </li>
            </ul>
            <div className="mt-3">
              <MoreLink href={STUDIO_BASE}>Studio overview</MoreLink>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
