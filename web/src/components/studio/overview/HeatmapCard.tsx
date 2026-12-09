"use client";

// Practice heatmap card (DST-Overview): time slots × weekdays, grey levels with a
// gold peak, legend under the title, the busiest window as a sentence below.

import { Sparkles } from "lucide-react";
import { useId } from "react";
import { hour24, hourLabel, monthLong, weekdayShort } from "@/lib/studio/format";
import type { IsoDate, PracticeHeatmap } from "@/lib/studio/types";
import { LevelGrid, LevelLegend } from "../charts/LevelGrid";

const LEVELS: [string, string, string, string] = ["Low", "Medium", "High", "Peak"];

export function busiestSentence(h: PracticeHeatmap): string | null {
  if (!h.busiest) return null;
  const { from_day, to_day, from_hour, to_hour } = h.busiest;
  const days = from_day === to_day ? weekdayShort(from_day) : `${weekdayShort(from_day)}–${weekdayShort(to_day)}`;
  return `Busiest ${days}, ${hour24(from_hour)}–${hour24(to_hour)}: a good slot for group classes.`;
}

/** Indexes of the busiest days, including a window that wraps past Sunday (Sat–Mon). */
function busiestCols(h: PracticeHeatmap): number[] {
  const b = h.busiest;
  if (!b) return [];
  const inside = (d: number) => (b.from_day <= b.to_day ? d >= b.from_day && d <= b.to_day : d >= b.from_day || d <= b.to_day);
  return h.days.map((d, i) => (inside(d) ? i : -1)).filter((i) => i >= 0);
}

export function HeatmapCard({ heatmap, month }: { heatmap: PracticeHeatmap; month: IsoDate }) {
  const headingId = useId();
  const rows = heatmap.slot_hours.map(hourLabel);
  const cols = heatmap.days.map(weekdayShort);
  const sentence = busiestSentence(heatmap);

  return (
    <section className="s-card flex h-full min-h-0 flex-col" style={{ padding: "20px 22px 20px 24px" }} aria-labelledby={headingId}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 id={headingId} className="s-card-title" style={{ fontSize: 17 }}>
          Practice heatmap
        </h2>
        <span className="text-[13.5px] text-[var(--s-text-3)]">{monthLong(month)}</span>
      </div>
      <LevelLegend names={LEVELS} className="mt-2 text-[13px]" />
      <div className="mt-3.5 min-h-0 flex-1">
        <LevelGrid
          label={`Practice by weekday and time of day.${sentence ? ` ${sentence}` : ""}`}
          rows={rows}
          cols={cols}
          levels={heatmap.levels}
          levelNames={LEVELS}
          rowLabelWidth={44}
          colLabels="bottom"
          legend={false}
          fill
          highlightCols={busiestCols(heatmap)}
          tip={(r, c) => (
            <>
              <strong>
                {cols[c]} · {rows[r]}
              </strong>
              <div>{LEVELS[heatmap.levels[r][c]]}</div>
            </>
          )}
        />
      </div>
      {sentence ? (
        <p className="mt-3.5 flex items-center gap-2.5 border-t border-white/10 pt-3.5 text-[13.5px]">
          <Sparkles size={13} aria-hidden className="flex-none text-[var(--s-gold)]" />
          {sentence}
        </p>
      ) : null}
    </section>
  );
}
