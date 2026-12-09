"use client";

// "All students" (DST-Students): status filter, coach chips, name search, table.
// A private coach's students are one counted line: never searchable, never by status.

import { GraduationCap, Lock, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { READINESS, STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { coachStyleLine, firstName, relativeDay } from "@/lib/studio/format";
import type { CoachRow, IsoDate, ReadinessStatus, StudentRow } from "@/lib/studio/types";
import { Chip, InfoTip, SearchField, Segmented } from "../controls";
import { DataTable, type Column } from "../DataTable";
import { Avatar, Button, EmptyState, ReadinessBar } from "../ui";

type StatusFilter = "all" | ReadinessStatus;

const STATUS_RANGE: Record<ReadinessStatus, [number, number]> = {
  ready: [READINESS.ready_min, 101],
  on_track: [READINESS.on_track_min, READINESS.ready_min],
  behind: [0, READINESS.on_track_min],
};

const PAGE = 16;

export function StudentsList({
  students,
  coaches,
  asOf,
  initialCoach,
  initialStatus,
}: {
  students: StudentRow[];
  coaches: CoachRow[];
  asOf: IsoDate;
  initialCoach: string | null;
  initialStatus: StatusFilter;
}) {
  const [status, setStatus] = useState<StatusFilter>(initialStatus);
  const [coach, setCoach] = useState<string>(initialCoach && coaches.some((c) => c.id === initialCoach) ? initialCoach : "all");
  const [query, setQuery] = useState("");

  const namedTotal = students.filter((s) => s.kind === "named").length;
  const privateGroups = students.filter((s) => s.kind === "private_group");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (coach !== "all" && s.coach_id !== coach) return false;
      if (s.kind === "private_group") return status === "all" && !q;
      if (q && !s.full_name.toLowerCase().includes(q)) return false;
      if (status !== "all") {
        const [min, max] = STATUS_RANGE[status];
        if (s.readiness === null || s.readiness < min || s.readiness >= max) return false;
      }
      return true;
    });
  }, [students, coach, status, query]);

  const hasNamed = rows.some((r) => r.kind === "named");
  const clear = () => {
    setStatus("all");
    setCoach("all");
    setQuery("");
  };

  const columns: Column<StudentRow>[] = [
    {
      id: "student",
      header: "Student",
      width: "31%",
      sortValue: (s) => (s.kind === "named" ? s.full_name : null),
      cell: (s) =>
        s.kind === "named" ? (
          <span className="flex min-w-0 items-center gap-3.5">
            <Avatar name={s.full_name} size={40} />
            <span className="flex min-w-0 flex-col">
              <span className="s-cell-name s-truncate">{s.full_name}</span>
              <span className="s-cell-sub s-truncate">
                {STYLE_LABEL[s.style]}{s.level ? ` · ${s.level}` : ""}
              </span>
            </span>
          </span>
        ) : (
          <span className="flex min-w-0 items-center gap-3.5">
            <Avatar name={null} size={40} />
            <span className="flex min-w-0 flex-col">
              <span className="s-cell-name s-truncate">{s.student_count} students · private coach</span>
              <span className="s-cell-sub s-truncate">{s.behind_count} behind, not named</span>
            </span>
          </span>
        ),
    },
    {
      id: "coach",
      header: "Coach",
      width: "19%",
      muted: true,
      sortValue: (s) => s.coach_name,
      cell: (s) =>
        s.kind === "named" ? (
          <span className="s-truncate block">{s.coach_name}</span>
        ) : (
          <span className="flex min-w-0 flex-col">
            <span className="s-truncate">{s.coach_name}</span>
            <span className="s-cell-sub s-truncate">
              {coachStyleLine(
                s.coach_styles.map((x) => STYLE_LABEL[x]),
                null,
              )}
            </span>
          </span>
        ),
    },
    {
      id: "readiness",
      header: "Readiness",
      width: "29%",
      sortValue: (s) => (s.kind === "named" ? s.readiness : null),
      cell: (s) => (s.kind === "named" ? <ReadinessBar value={s.readiness} showStatus /> : <span className="s-muted">—</span>),
    },
    {
      id: "lessons",
      header: "Lessons",
      width: "84px",
      align: "right",
      sortValue: (s) => (s.kind === "named" ? s.lesson_count : null),
      cell: (s) => (s.kind === "named" ? s.lesson_count : <span className="s-muted">—</span>),
    },
    {
      id: "practice",
      header: "Last practice",
      width: "124px",
      align: "right",
      muted: true,
      sortValue: (s) => (s.kind === "named" && s.last_practice_at ? Date.parse(s.last_practice_at) : null),
      cell: (s) => (s.kind === "named" ? relativeDay(s.last_practice_at, asOf) : "—"),
    },
  ];

  return (
    <section className="s-card" style={{ padding: "20px 24px 16px" }} aria-labelledby="st-all">
      <div className="flex flex-wrap items-center gap-3">
        <span className="s-icon-badge">
          <GraduationCap size={14} aria-hidden />
        </span>
        <h2 id="st-all" className="s-card-title" style={{ fontSize: 16 }}>
          All students
        </h2>
        <span className="text-[13px] text-[var(--s-text-3)]">Highest readiness first</span>
        <InfoTip>
          Readiness comes from what the coach corrected and what the student practised in between. Ready 70% and above, on
          track 60–69%, behind under 60%.
        </InfoTip>
        <div className="ml-auto">
          <Segmented
            label="Readiness status"
            value={status}
            onChange={setStatus}
            options={[
              { value: "all", label: "All" },
              { value: "ready", label: "Ready" },
              { value: "on_track", label: "On track" },
              { value: "behind", label: "Behind" },
            ]}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Coach">
          <Chip pressed={coach === "all"} onClick={() => setCoach("all")}>
            All coaches
          </Chip>
          {coaches.map((c) => (
            <Chip
              key={c.id}
              pressed={coach === c.id}
              onClick={() => setCoach(c.id)}
              count={c.student_count}
              icon={c.sharing === "private" ? <Lock size={12} aria-label="private" /> : undefined}
            >
              {firstName(c.full_name)}
            </Chip>
          ))}
        </div>
        <SearchField
          label="Search named students"
          placeholder="Search named students"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          pill
          className="w-[280px]"
        />
      </div>

      <div className="mt-3">
        <DataTable
          key={`${status}-${coach}-${query}`}
          caption="Students, sorted by readiness"
          columns={columns}
          rows={hasNamed || rows.length ? rows : []}
          rowKey={(s) => (s.kind === "named" ? s.id : `private-${s.coach_id}`)}
          defaultSort={{ id: "readiness", dir: "desc" }}
          pinBottom={(s) => s.kind === "private_group"}
          limit={PAGE}
          rowHref={(s) => (s.kind === "named" ? `${STUDIO_BASE}/students/${s.id}` : null)}
          rowLinkLabel={(s) => (s.kind === "named" ? `Open ${s.full_name}` : "")}
          empty={
            <EmptyState
              icon={<Search size={20} aria-hidden />}
              title="No named students match"
              body={coach !== "all" && coaches.find((c) => c.id === coach)?.sharing === "private" ? "This coach keeps names private: only totals exist." : undefined}
              action={
                <Button variant="outline" size="sm" onClick={clear}>
                  Clear filters
                </Button>
              }
            />
          }
          footer={({ shown, total, showAll, expanded }) => {
            const namedShown = rows.filter((r) => r.kind === "named").length;
            return (
              <>
                {privateGroups.some((g) => rows.includes(g)) || status !== "all" ? (
                  <p className="mt-3 flex items-center gap-2 rounded-[14px] bg-black/30 px-4 py-3 text-[13.5px] text-[var(--s-text-2)]">
                    <Lock size={14} aria-hidden className="flex-none" />
                    {privateGroups.map((g) => (g.kind === "private_group" ? (
                      <span key={g.coach_id}>
                        <strong className="font-semibold text-white">{g.student_count} students of a private coach</strong> count in totals,
                        not by status.
                      </span>
                    ) : null))}
                  </p>
                ) : null}
                <div className="s-table-foot">
                  <span>
                    Showing {Math.min(shown, namedShown)} of {namedTotal} named students
                  </span>
                  {!expanded && shown < total ? (
                    <button type="button" className="s-text-btn" onClick={showAll}>
                      Show all {total}
                    </button>
                  ) : null}
                </div>
              </>
            );
          }}
        />
      </div>
    </section>
  );
}
