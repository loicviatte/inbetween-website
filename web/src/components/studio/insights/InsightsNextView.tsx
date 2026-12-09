"use client";

// Insights, "Next classes" tab (DST-Insights).

import Link from "next/link";
import { ArrowRight, ArrowUp, Check, Lock, MessageSquare, Send, Sparkles, Target, Users, LayoutGrid, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { studioActions } from "@/lib/studio/actions";
import { MIN_GROUP_SIZE, STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { formatNumber } from "@/lib/studio/format";
import type { ActRow, ClassTheme, DanceStyle, InsightsNext } from "@/lib/studio/types";
import { InfoTip, Tabs, tabPanelProps } from "../controls";
import { Avatar, Button, KpiCard } from "../ui";

type StyleFilter = "all" | DanceStyle;

function CardHead({ icon: Icon, title, info, right, id }: { icon: LucideIcon; title: string; info?: string; right?: React.ReactNode; id: string }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="s-icon-badge">
        <Icon size={14} aria-hidden />
      </span>
      <h2 id={id} className="s-card-title" style={{ fontSize: 15 }}>
        {title}
      </h2>
      {info ? <InfoTip>{info}</InfoTip> : null}
      {right ? <div className="ml-auto flex flex-wrap items-center gap-3">{right}</div> : null}
    </div>
  );
}

export function ClassTile({ c, max, first }: { c: ClassTheme; max: number; first: boolean }) {
  return (
    <div
      className="flex min-h-[262px] flex-col rounded-[22px] border p-4"
      style={{
        background: "rgba(0,0,0,0.28)",
        borderColor: first ? "rgba(240,194,74,0.6)" : "rgba(255,255,255,0.08)",
        boxShadow: first ? "0 0 0 1px rgba(240,194,74,0.15), 0 10px 30px rgba(240,194,74,0.08)" : undefined,
      }}
    >
      <span className="s-pill self-start">
        {STYLE_LABEL[c.style]} · {c.level}
      </span>
      <div className="relative mt-4 flex flex-col gap-3 pl-6">
        <span aria-hidden className="absolute bottom-6 left-[6px] top-4 border-l border-dashed border-white/25" />
        <div>
          <Check size={13} aria-hidden className="absolute left-0 mt-0.5 text-[var(--s-text-3)]" />
          <p className="text-[12.5px] text-[var(--s-text-3)]">Last class</p>
          <p className="text-[13.5px] text-[var(--s-text-2)]">{c.last_class}</p>
        </div>
        <div>
          <span aria-hidden className="absolute left-0 mt-1 block h-3.5 w-3.5 rounded-full border-2 border-[var(--s-gold)] bg-[#14171d]" />
          <p className="text-[12.5px] text-[var(--s-text-3)]">Next class</p>
          <p className="text-[18px] font-medium leading-snug">{c.next_class}</p>
          {c.also_strong ? (
            <p className="mt-2 text-[12.5px] text-[var(--s-text-3)]">
              Also strong: {c.also_strong.topic} · {c.also_strong.students} students
            </p>
          ) : null}
        </div>
      </div>
      <div className="mt-auto pt-4">
        <p className="flex items-baseline gap-1.5">
          <span className="text-[18px] font-semibold">{c.students}</span>
          <span className="text-[13px] text-[var(--s-text-3)]">students</span>
          <InfoTip>Students who have this focus point active today, across all coaches who teach at your studio.</InfoTip>
        </p>
        <span className="mt-2 block h-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
          <span className="block h-full rounded-full" style={{ width: `${(c.students / max) * 100}%`, background: first ? "var(--s-gold)" : "rgba(240,194,74,0.65)" }} />
        </span>
      </div>
    </div>
  );
}

function ActRowView({ r }: { r: ActRow }) {
  return (
    <li className="flex items-center gap-3 py-3">
      {r.kind === "named" ? (
        <>
          <Avatar name={r.full_name} size={32} />
          <Link href={`${STUDIO_BASE}/students/${r.student_id}`} className="-my-1.5 inline-block py-1.5 text-[14.5px] font-medium hover:underline">
            {r.full_name}
          </Link>
          <span className="text-[13.5px] text-[var(--s-text-3)]">{r.coach_name}</span>
        </>
      ) : (
        <>
          <Avatar name={null} size={32} />
          <span className="text-[14.5px] font-medium">
            {r.count} {r.count === 1 ? "student" : "students"} · private coach
          </span>
        </>
      )}
      <span className="ml-auto text-[14px] font-semibold">{r.metric}</span>
      <Button
        variant="outline"
        size="sm"
        aria-label={r.kind === "private_group" ? "Send progress recap. Sent without showing you who" : `Send progress recap to ${r.full_name}`}
        onClick={() => studioActions.sendProgressRecap(r.kind === "named" ? [r.student_id] : [])}
      >
        Send progress recap
      </Button>
      {r.kind === "named" ? (
        <button type="button" className="s-iconbtn s-iconbtn--sm" aria-label={`Message ${r.coach_name}`} onClick={() => studioActions.messageCoach(r.coach_id)}>
          <MessageSquare size={15} aria-hidden />
        </button>
      ) : (
        <span className="w-9" aria-hidden />
      )}
    </li>
  );
}

const LEVEL_BG = ["rgba(255,255,255,0.08)", "rgba(240,194,74,0.28)", "rgba(240,194,74,0.55)", "#f0c24a"];

function levelOf(v: number, max: number): number {
  const r = v / max;
  return r > 0.75 ? 3 : r > 0.45 ? 2 : r > 0.25 ? 1 : 0;
}

export function InsightsNextView({ data, isoMonthPrev }: { data: InsightsNext; isoMonthPrev: string }) {
  const [style, setStyle] = useState<StyleFilter>("all");
  const [peopleTab, setPeopleTab] = useState<"no_practice" | "corrections_returning" | "fewer_lessons">("no_practice");

  const themed = data.classes.filter((c) => c.next_class !== null);
  const waiting = data.classes.filter((c) => c.next_class === null);
  const shownThemed = themed.filter((c) => style === "all" || c.style === style);
  const shownWaiting = waiting.filter((c) => style === "all" || c.style === style);
  const studentsHelped = themed.reduce((n, c) => n + c.students, 0);
  const maxStudents = Math.max(1, ...themed.map((c) => c.students));
  const count = (rows: ActRow[]) => rows.reduce((n, r) => n + (r.kind === "named" ? 1 : r.count), 0);
  const toFollowUp = count(data.people.no_practice) + count(data.people.corrections_returning) + count(data.people.fewer_lessons);

  const rc = data.returning;
  const rowsIdx = rc.styles.map((s, i) => [s, i] as const).filter(([s]) => style === "all" || s === style);
  const max = Math.max(...rc.values.flat());
  let top: [number, number] = [0, 0];
  rc.values.forEach((row, r) => row.forEach((v, c) => (v > rc.values[top[0]][top[1]] ? (top = [r, c]) : null)));

  const PEOPLE_INFO: Record<typeof peopleTab, string> = {
    no_practice: `Students who haven't practised in the app for ${data.follow_up_days} days, after their coach was already alerted.`,
    corrections_returning: "The same correction keeps coming back. Students who feel stuck are more likely to stop.",
    fewer_lessons: "Lessons this month dropped by half or more compared with this student's usual rhythm.",
  };

  return (
    <>
      <div className="-mt-2 flex justify-end">
        <div role="group" aria-label="Style" className="flex gap-1">
          {(["all", "latin", "ballroom"] as const).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={style === s}
              onClick={() => setStyle(s)}
              className="min-h-8 rounded-lg px-2.5 text-[14px] text-[var(--s-text-3)] aria-pressed:text-white aria-pressed:underline aria-pressed:decoration-[var(--s-gold)] aria-pressed:underline-offset-8"
            >
              {s === "all" ? "All" : STYLE_LABEL[s]}
            </button>
          ))}
        </div>
      </div>

      <section className="grid grid-cols-4 gap-4" aria-label="Insights at a glance">
        <KpiCard
          icon={Users}
          label="To follow up"
          value={toFollowUp}
          unit="students"
          foot={
            <span className="inline-flex items-center gap-1.5">
              after {data.follow_up_days} days with their coach
              <InfoTip>{`Only students whose coach couldn't turn things around within ${data.follow_up_days} days. Names show only for coaches who share details.`}</InfoTip>
            </span>
          }
          href="#people"
          hrefLabel="Go to people to act on"
        />
        <KpiCard
          icon={Sparkles}
          label="Classes with a theme"
          value={themed.length}
          foot={
            <span className="inline-flex items-center gap-1.5">
              one per class type
              <InfoTip>Picked from the focus points your students are working on right now, for this style and level. One correction if enough students share it, otherwise a wider theme.</InfoTip>
            </span>
          }
        />
        <KpiCard
          icon={LayoutGrid}
          label="Students it helps"
          value={studentsHelped}
          unit="students"
          foot={
            <span className="inline-flex items-center gap-1.5">
              work this with their coach
              <InfoTip>Students who have this focus point active today, across all coaches who teach at your studio.</InfoTip>
            </span>
          }
        />
        <KpiCard
          icon={Target}
          label="Attended last classes"
          value={data.attended_sessions}
          unit="sessions"
          foot={
            <span className="inline-flex items-center gap-1.5">
              confirmed in the app
              <InfoTip>A student who confirms they attended gets one practice session on that focus point. Only their coach marks it as fixed.</InfoTip>
            </span>
          }
        />
      </section>

      <section className="s-card" style={{ padding: 20 }} aria-labelledby="in-next">
        <CardHead
          id="in-next"
          icon={Sparkles}
          title="Next group classes"
          info="For each class type: what the last class worked on and the suggested theme for the next one"
          right={
            <>
              <span className="text-[13px] text-[var(--s-text-3)]">Notices go out automatically the day before</span>
              <Button variant="outline" size="sm" icon={<Send size={14} aria-hidden />} onClick={() => studioActions.sendClassNudge("all")}>
                Send now
              </Button>
            </>
          }
        />
        <div className="mt-4 grid grid-cols-4 gap-3">
          {shownThemed.map((c, i) => (
            <ClassTile key={c.id} c={c} max={maxStudents} first={i === 0 && style === "all"} />
          ))}
          {shownThemed.length === 0 ? <p className="col-span-4 py-6 text-center text-[var(--s-text-3)]">No group class of this style yet.</p> : null}
        </div>
        {shownWaiting.map((c) => (
          <div key={c.id} className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-[18px] border border-dashed border-white/20 px-4 py-3 text-[13.5px]">
            <span className="s-pill">
              {STYLE_LABEL[c.style]} · {c.level}
            </span>
            <span className="inline-flex items-center gap-2 text-[var(--s-text-3)]">
              <Check size={13} aria-hidden /> Last class <span className="text-white">{c.classes_recorded} class recorded</span>
            </span>
            <span className="text-[var(--s-text-3)]">
              Next class <span className="font-medium text-white">Not enough history yet</span>
            </span>
            <span className="ml-auto inline-flex items-center gap-2 text-[var(--s-text-3)]">
              <span className="block h-1 w-16 overflow-hidden rounded-full bg-white/10" aria-hidden>
                <span className="block h-full bg-white/50" style={{ width: `${(c.classes_recorded / c.classes_needed) * 100}%` }} />
              </span>
              {c.classes_recorded} of {c.classes_needed} classes
              <InfoTip>{`Themes start after ${c.classes_needed} classes of this type are started in the app.`}</InfoTip>
            </span>
          </div>
        ))}
      </section>

      <section className="s-card" id="people" style={{ padding: 20 }} aria-labelledby="in-people">
        <CardHead id="in-people" icon={Users} title="People to act on" info={`Only students whose coach couldn't turn things around within ${data.follow_up_days} days. Names show only for coaches who share details.`} />
        <div className="mt-4 flex items-center gap-2">
          <Tabs
            idBase="people"
            label="People to act on"
            value={peopleTab}
            onChange={setPeopleTab}
            options={[
              { value: "no_practice", label: "No practice", count: count(data.people.no_practice) },
              { value: "corrections_returning", label: "Corrections returning", count: count(data.people.corrections_returning) },
              { value: "fewer_lessons", label: "Fewer lessons", count: count(data.people.fewer_lessons) },
            ]}
          />
          <InfoTip label="About this list">{PEOPLE_INFO[peopleTab]}</InfoTip>
        </div>
        <ul {...tabPanelProps("people", peopleTab)} className="s-rows m-0 mt-2 list-none p-0 outline-none">
          {data.people[peopleTab].map((r) => (
            <ActRowView key={r.kind === "named" ? r.student_id : `p-${r.coach_id}`} r={r} />
          ))}
          {data.people[peopleTab].length === 0 ? (
            <li className="py-6 text-center text-[14px] text-[var(--s-text-3)]">Nobody to follow up here right now.</li>
          ) : null}
        </ul>
      </section>

      <section className="s-card" style={{ padding: 20 }} aria-labelledby="in-returning">
        <CardHead
          id="in-returning"
          icon={LayoutGrid}
          title="Corrections that keep coming back"
          info="Corrections that come back, per 10 lessons, by category. It adjusts for how much each style is taught."
        />
        <div className="mt-4 flex items-center justify-between text-[13px] text-[var(--s-text-3)]">
          <span className="flex items-center gap-2" aria-hidden>
            Rarely
            {LEVEL_BG.map((bg) => (
              <span key={bg} className="block h-2.5 w-7 rounded-sm" style={{ background: bg }} />
            ))}
            Often
          </span>
          <span>per 10 lessons</span>
        </div>
        <table className="mt-4 w-full border-separate" style={{ borderSpacing: 6, tableLayout: "fixed" }}>
          <caption className="s-sr-only">Returning corrections per 10 lessons, by style and category</caption>
          <thead>
            <tr>
              <th style={{ width: "12%" }} />
              {rc.categories.map((c) => (
                <th key={c} scope="col" className="h-7 text-center text-[13px] font-normal text-[var(--s-text-3)]">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rowsIdx.map(([s, r]) => (
              <tr key={s}>
                <th scope="row" className="text-left text-[14.5px] font-medium">
                  {STYLE_LABEL[s]}
                </th>
                {rc.values[r].map((v, c) => {
                  const lv = levelOf(v, max);
                  const isTop = top[0] === r && top[1] === c;
                  return (
                    <td
                      key={c}
                      className="h-9 rounded-lg text-center text-[13.5px] font-medium tabular-nums"
                      style={{
                        background: LEVEL_BG[lv],
                        color: lv === 3 ? "#141005" : "#ffffff",
                        outline: isTop ? "2px solid #ffffff" : undefined,
                        outlineOffset: -2,
                      }}
                      title={`${rc.categories[c]} · ${STYLE_LABEL[s]} · ${formatNumber(v)} returning corrections per 10 lessons`}
                    >
                      {v.toFixed(1)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {rc.top ? (
          <p className="mt-4 flex flex-wrap items-center gap-3 text-[13.5px] text-[var(--s-text-3)]">
            {STYLE_LABEL[rc.top.style]} {rc.top.category.toLowerCase()} comes back most
            <span className="s-delta-chip s-delta-chip--bad">
              <ArrowUp size={11} strokeWidth={2.6} aria-hidden />
              {rc.top.delta_vs_prev.toFixed(1)} vs {isoMonthPrev}
            </span>
            <button type="button" className="s-link" onClick={() => studioActions.sendClassNudge("theme")}>
              Make it a theme <ArrowRight size={14} aria-hidden />
            </button>
          </p>
        ) : null}
      </section>

      <p className="flex items-start gap-2 px-1 text-[12.5px] text-[var(--s-text-3)]">
        <Lock size={13} aria-hidden className="mt-0.5 flex-none" />
        Built from lesson totals. Groups under {MIN_GROUP_SIZE} students are merged so no one can be recognised. Private coaches show as numbers only. Studios never see
        recordings or transcripts.
      </p>
    </>
  );
}
