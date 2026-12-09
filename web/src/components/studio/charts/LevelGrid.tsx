"use client";

// A grid of cells coloured by level (0–3). Two uses:
// - Practice heatmap: 7 days × 5 time slots, Low / Medium / High / Peak.
// - Corrections that keep coming back: style × category, highest cell outlined.
// One tab stop; arrow keys move between cells; tooltip on hover and focus.

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { HeatLevel } from "@/lib/studio/types";

const LEVEL_BG = ["var(--s-heat-0)", "var(--s-heat-1)", "var(--s-heat-2)", "var(--s-heat-3)"];

export interface LevelGridProps {
  label: string;
  rows: string[];
  cols: string[];
  /** levels[row][col] */
  levels: HeatLevel[][];
  levelNames: [string, string, string, string];
  tip: (row: number, col: number) => ReactNode;
  /** Outline the highest cell (first one if tied). */
  highlightMax?: boolean;
  /** Width of the row-label column. */
  rowLabelWidth?: number;
  /** Fixed cell height. Omit with `fill` to stretch the grid to its container. */
  cellHeight?: number;
  /** Column labels above (default) or under the grid. */
  colLabels?: "top" | "bottom";
  /** Show the legend under the grid (default). Use <LevelLegend> to place it elsewhere. */
  legend?: boolean;
  /** Stretch rows to fill the parent's height. */
  fill?: boolean;
  /** Column indexes whose label is emphasised (e.g. the busiest days). */
  highlightCols?: number[];
}

export function LevelLegend({ names, className }: { names: [string, string, string, string]; className?: string }) {
  return (
    <div className={["s-legend", className].filter(Boolean).join(" ")} aria-hidden>
      {names.map((name, i) => (
        <span key={name} className="s-legend-item">
          <span className="s-legend-swatch" style={{ background: LEVEL_BG[i], width: 10, height: 10, borderRadius: 3 }} />
          {name}
        </span>
      ))}
    </div>
  );
}

export function LevelGrid({
  label,
  rows,
  cols,
  levels,
  levelNames,
  tip,
  highlightMax,
  rowLabelWidth = 56,
  cellHeight = 34,
  colLabels = "top",
  legend = true,
  fill = false,
  highlightCols = [],
}: LevelGridProps) {
  const [focus, setFocus] = useState<[number, number]>([0, 0]);
  const [shown, setShown] = useState<[number, number] | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  let max: [number, number] | null = null;
  if (highlightMax) {
    let best = -1;
    levels.forEach((r, ri) =>
      r.forEach((v, ci) => {
        if (v > best) {
          best = v;
          max = [ri, ci];
        }
      }),
    );
  }

  const move = (r: number, c: number) => {
    const nr = Math.max(0, Math.min(rows.length - 1, r));
    const nc = Math.max(0, Math.min(cols.length - 1, c));
    setFocus([nr, nc]);
    setShown([nr, nc]);
    gridRef.current?.querySelector<HTMLElement>(`[data-cell="${nr}-${nc}"]`)?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const [r, c] = focus;
    if (e.key === "ArrowRight") move(r, c + 1);
    else if (e.key === "ArrowLeft") move(r, c - 1);
    else if (e.key === "ArrowDown") move(r + 1, c);
    else if (e.key === "ArrowUp") move(r - 1, c);
    else if (e.key === "Escape") setShown(null);
    else return;
    e.preventDefault();
  };

  const header = (
    <div role="row" className="contents">
      <span role="columnheader" aria-hidden />
      {cols.map((c, ci) => (
        <span key={c} role="columnheader" className="s-grid-col truncate text-center" data-on={highlightCols.includes(ci) || undefined}>
          {c}
        </span>
      ))}
    </div>
  );
  const rowsTemplate = fill
    ? colLabels === "top"
      ? `20px repeat(${rows.length}, minmax(0, 1fr))`
      : `repeat(${rows.length}, minmax(0, 1fr)) 20px`
    : undefined;

  return (
    <div className="s-chart" style={fill ? { height: "100%", display: "flex", flexDirection: "column" } : undefined}>
      <div
        ref={gridRef}
        role="grid"
        aria-label={label}
        onKeyDown={onKey}
        onPointerLeave={() => setShown(null)}
        className="grid gap-1.5"
        style={{
          // The label column grows with bigger text instead of clipping "12 PM".
          gridTemplateColumns: `minmax(${rowLabelWidth}px, max-content) repeat(${cols.length}, minmax(0, 1fr))`,
          gridTemplateRows: rowsTemplate,
          flex: fill ? "1 1 auto" : undefined,
          minHeight: 0,
        }}
      >
        {colLabels === "top" ? header : null}
        {rows.map((r, ri) => (
          <div key={r} role="row" className="contents">
            <span role="rowheader" className="s-grid-row flex items-center whitespace-nowrap pr-1">
              {r}
            </span>
            {cols.map((c, ci) => {
              const lv = levels[ri]?.[ci] ?? 0;
              const isMax = max !== null && max[0] === ri && max[1] === ci;
              const isShown = shown !== null && shown[0] === ri && shown[1] === ci;
              return (
                <div key={c} role="gridcell" className="relative" style={fill ? { minHeight: 0 } : undefined}>
                  <button
                    type="button"
                    data-cell={`${ri}-${ci}`}
                    tabIndex={focus[0] === ri && focus[1] === ci ? 0 : -1}
                    aria-label={`${r}, ${c}: ${levelNames[lv]}`}
                    data-max={isMax || undefined}
                    className="s-grid-cell"
                    style={{ background: LEVEL_BG[lv], height: fill ? "100%" : cellHeight }}
                    onPointerEnter={() => setShown([ri, ci])}
                    onFocus={() => {
                      setFocus([ri, ci]);
                      setShown([ri, ci]);
                    }}
                    onBlur={() => setShown(null)}
                  />
                  {isShown ? (
                    <div className="s-chart-tip" style={{ left: "50%", top: 0 }}>
                      {tip(ri, ci)}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
        {colLabels === "bottom" ? header : null}
      </div>
      {legend ? <LevelLegend names={levelNames} className="mt-4" /> : null}
    </div>
  );
}
