"use client";

// "All coaches" table (DST-Coaches). A private coach shows totals only: no date of
// last lesson, never a student.

import { ArrowDownUp } from "lucide-react";
import { useState } from "react";
import { STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { coachStyleLine, monthLong, relativeTime } from "@/lib/studio/format";
import type { CoachRow, IsoDate } from "@/lib/studio/types";
import { InfoTip, Select } from "../controls";
import { DataTable, type Column, type SortState } from "../DataTable";
import { Avatar, DeltaChip, ReadinessBar, SharingTag } from "../ui";

type SortKey = "readiness" | "students" | "lessons" | "behind" | "coach";

const SORTS: { value: SortKey; label: string; sort: SortState }[] = [
  { value: "readiness", label: "Avg readiness", sort: { id: "readiness", dir: "desc" } },
  { value: "students", label: "Students", sort: { id: "students", dir: "desc" } },
  { value: "lessons", label: "Lessons", sort: { id: "lessons", dir: "desc" } },
  { value: "behind", label: "Most behind", sort: { id: "behind", dir: "desc" } },
  { value: "coach", label: "Name", sort: { id: "coach", dir: "asc" } },
];

export function CoachesTable({ coaches, month, asOf }: { coaches: CoachRow[]; month: IsoDate; asOf: IsoDate }) {
  const [sort, setSort] = useState<SortState>({ id: "readiness", dir: "desc" });
  const sortKey = SORTS.find((s) => s.sort.id === sort.id)?.value ?? "readiness";
  const prevMonth = (() => {
    const d = new Date(month);
    d.setUTCMonth(d.getUTCMonth() - 1);
    return monthLong(d.toISOString()).slice(0, 3);
  })();

  const columns: Column<CoachRow>[] = [
    {
      id: "coach",
      header: "Coach",
      width: "23%",
      sortValue: (c) => c.full_name,
      cell: (c) => (
        <span className="flex min-w-0 items-center gap-3.5">
          <Avatar name={c.full_name} size={40} />
          <span className="flex min-w-0 flex-col">
            <span className="s-cell-name s-truncate">{c.full_name}</span>
            <span className="s-cell-sub s-truncate">
              {coachStyleLine(
                c.styles.map((s) => STYLE_LABEL[s]),
                c.focus_group,
              )}
            </span>
          </span>
        </span>
      ),
    },
    {
      id: "sharing",
      header: "Data sharing",
      width: "15%",
      cell: (c) =>
        c.sharing === "private" ? (
          <span className="inline-flex items-center gap-1.5">
            <SharingTag sharing="private" />
            <InfoTip label="About private coaches">This coach keeps lesson details private. You see totals only.</InfoTip>
          </span>
        ) : (
          <SharingTag sharing="shares_details" />
        ),
    },
    { id: "students", header: "Students", width: "88px", align: "right", sortValue: (c) => c.student_count, cell: (c) => c.student_count },
    { id: "lessons", header: "Lessons", width: "84px", align: "right", sortValue: (c) => c.lesson_count, cell: (c) => c.lesson_count },
    {
      id: "delta",
      header: `vs ${prevMonth}`,
      width: "76px",
      sortValue: (c) => c.lesson_delta,
      cell: (c) => <DeltaChip value={c.lesson_delta} tone="signed" />,
    },
    {
      id: "readiness",
      header: "Avg readiness",
      width: "20%",
      sortValue: (c) => c.avg_readiness,
      cell: (c) => (c.avg_readiness === null ? <span className="s-muted">—</span> : <ReadinessBar value={c.avg_readiness} />),
    },
    {
      id: "behind",
      header: "Behind",
      headerAside: (
        <InfoTip label="About Behind">
          Behind means readiness under 60%. Every coach&apos;s totals count; names come only from coaches who share.
        </InfoTip>
      ),
      width: "112px",
      align: "right",
      sortValue: (c) => c.behind_count,
      cell: (c) => (
        <span className="whitespace-nowrap">
          {c.behind_count} <span className="s-muted">of {c.student_count}</span>
        </span>
      ),
    },
    {
      id: "last",
      header: "Last lesson",
      width: "112px",
      align: "right",
      muted: true,
      cell: (c) => (c.sharing === "private" ? <span title="Private to the coach">—</span> : relativeTime(c.last_lesson_at, asOf)),
    },
  ];

  return (
    <section className="s-card" style={{ padding: "20px 24px 12px" }} aria-labelledby="coaches-all" id="coaches">
      <div className="s-card-head">
        <div className="flex items-center gap-3">
          <h2 id="coaches-all" className="s-card-title" style={{ fontSize: 16 }}>
            All coaches
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">{monthLong(month)}</span>
        </div>
        <Select
          label="Sort by"
          variant="pill"
          align="end"
          icon={<ArrowDownUp size={15} aria-hidden />}
          value={sortKey}
          onChange={(v) => setSort(SORTS.find((s) => s.value === v)!.sort)}
          options={SORTS.map((s) => ({ value: s.value, label: s.value === sortKey ? `Sort by: ${s.label}` : s.label }))}
        />
      </div>
      <DataTable
        caption="All coaches"
        columns={columns}
        rows={coaches}
        rowKey={(c) => c.id}
        sort={sort}
        onSortChange={setSort}
        limit={30}
        rowHref={(c) => `${STUDIO_BASE}/coaches/${c.id}`}
        rowLinkLabel={(c) => `Open ${c.full_name}`}
        footer={({ shown, total, showAll, expanded }) =>
          !expanded && shown < total ? (
            <div className="s-table-foot">
              <span>
                {shown} of {total}
              </span>
              <button type="button" className="s-text-btn" onClick={showAll}>
                Show all
              </button>
            </div>
          ) : null
        }
      />
    </section>
  );
}
