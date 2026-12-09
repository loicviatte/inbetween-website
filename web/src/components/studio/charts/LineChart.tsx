"use client";

// Readiness trend in the DST-Overview style: the first series is the gold line
// (gradient stroke, soft glow, area fill, hollow points, last point filled with a
// dotted guide down). Extra series are drawn muted and dashed (e.g. studio average).
// Tooltip on hover; arrow keys when focused.

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { monthLong, monthShort } from "@/lib/studio/format";
import type { TrendSeries } from "@/lib/studio/types";

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  // A first guess so the chart draws on the first render; corrected once measured.
  const [w, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

export function LineChart({
  series,
  label,
  height = 292,
  yMin = 40,
  yMax = 70,
  yStep = 10,
  unit = "%",
  refLine,
  verticalGrid = false,
  highlightLast = false,
  labels,
  titles,
}: {
  series: TrendSeries[];
  /** Accessible summary of what the chart shows. */
  label: string;
  height?: number;
  yMin?: number;
  yMax?: number;
  yStep?: number;
  unit?: string;
  /** Goal or threshold, drawn as a white dashed line. */
  refLine?: { value: number; label: string; tone?: "white" | "red" };
  /** Dashed vertical line at each month (coach and student pages). */
  verticalGrid?: boolean;
  /** Gold capsule behind the last month, with its values in a pill when not hovering. */
  highlightLast?: boolean;
  /** Category labels instead of month names (e.g. competitions). */
  labels?: string[];
  /** Names for the tooltip and the highlighted pill, when they differ from the axis labels. */
  titles?: string[];
}) {
  const uid = useId().replace(/:/g, "");
  const [wrapRef, width] = useWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const main = series[0];
  const points = main?.points ?? [];
  const n = points.length;

  const pad = { l: 44, r: 24, t: 8, b: 28 };
  const w = Math.max(0, width - pad.l - pad.r);
  const h = height - pad.t - pad.b;
  const x = (i: number) => pad.l + (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => pad.t + h - ((Math.max(yMin, Math.min(yMax, v)) - yMin) / (yMax - yMin)) * h;
  const ticks: number[] = [];
  for (let t = yMin; t <= yMax; t += yStep) ticks.push(t);

  const xLabel = (i: number) => labels?.[i] ?? monthShort(points[i].month);
  const longLabel = (i: number) => titles?.[i] ?? labels?.[i] ?? monthLong(points[i].month);
  const coords = (s: TrendSeries) =>
    s.points.map((p, i) => (p.value === null ? null : ([x(i), y(p.value)] as const))).filter((c): c is readonly [number, number] => c !== null);
  const mainCoords = main ? coords(main) : [];
  const line = mainCoords.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join(" ");
  const last = mainCoords[mainCoords.length - 1];
  const base = pad.t + h;
  const area = last ? `${mainCoords[0][0]},${base} ${line} ${last[0]},${base}` : "";

  const onMove = (clientX: number, rect: DOMRect) => {
    if (n === 0) return;
    const rel = clientX - rect.left - pad.l;
    setHover(Math.max(0, Math.min(n - 1, Math.round((rel / Math.max(1, w)) * (n - 1)))));
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") setHover((v) => Math.min(n - 1, (v ?? -1) + 1));
    else if (e.key === "ArrowLeft") setHover((v) => Math.max(0, (v ?? n) - 1));
    else if (e.key === "Escape") setHover(null);
    else return;
    e.preventDefault();
  };

  const refColor = refLine?.tone === "red" ? "var(--s-red)" : "rgba(255,255,255,0.6)";

  return (
    <div ref={wrapRef} className="s-chart">
      {width > 0 ? (
        <svg
          width={width}
          height={height}
          role="img"
          aria-label={label}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
          onPointerMove={(e) => onMove(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <linearGradient id={`${uid}-l`} gradientUnits="userSpaceOnUse" x1={pad.l} y1="0" x2={width} y2="0">
              <stop offset="0" stopColor="#e8b530" stopOpacity="0.25" />
              <stop offset="0.6" stopColor="#f0c24a" stopOpacity="0.9" />
              <stop offset="1" stopColor="#f9df9b" />
            </linearGradient>
            <linearGradient id={`${uid}-a`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f0c24a" stopOpacity="0.16" />
              <stop offset="1" stopColor="#f0c24a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id={`${uid}-c`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f0c24a" stopOpacity="0.45" />
              <stop offset="1" stopColor="#f0c24a" stopOpacity="0.04" />
            </linearGradient>
            <filter id={`${uid}-f`} filterUnits="userSpaceOnUse" x="0" y="-20" width={width + 40} height={height + 40}>
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={pad.l} x2={pad.l + w + pad.r} y1={y(t)} y2={y(t)} stroke="rgba(255,255,255,0.08)" />
              <text x={0} y={y(t) + 4}>
                {t}
                {unit}
              </text>
            </g>
          ))}
          {verticalGrid
            ? points.map((p, i) => (
                <line key={p.month} x1={x(i)} x2={x(i)} y1={pad.t} y2={pad.t + h} stroke="rgba(255,255,255,0.12)" strokeDasharray="3 4" />
              ))
            : null}
          {highlightLast && last ? (
            <rect x={last[0] - 17} y={last[1] - 14} width={34} height={pad.t + h - last[1] + 14} rx={17} fill={`url(#${uid}-c)`} />
          ) : null}
          {refLine ? (
            <line
              x1={pad.l}
              x2={pad.l + w + pad.r}
              y1={y(refLine.value)}
              y2={y(refLine.value)}
              stroke={refColor}
              strokeDasharray="4 5"
            >
              <title>{refLine.label}</title>
            </line>
          ) : null}
          {series.slice(1).map((s) => (
            <polyline
              key={s.id}
              points={coords(s)
                .map(([a, b]) => `${a},${b}`)
                .join(" ")}
              fill="none"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth={1.75}
              strokeDasharray="5 5"
            />
          ))}
          {main && last ? (
            <>
              <polygon points={area} fill={`url(#${uid}-a)`} />
              <line x1={last[0]} x2={last[0]} y1={last[1]} y2={base} stroke="rgba(255,255,255,0.3)" strokeDasharray="2 4" />
              <polyline points={line} fill="none" stroke="#f0c24a" strokeWidth={6} filter={`url(#${uid}-f)`} opacity={0.4} />
              <polyline points={line} fill="none" stroke={`url(#${uid}-l)`} strokeWidth={2.5} strokeLinejoin="miter" />
              {mainCoords.map(([a, b], i) => (
                <circle
                  key={i}
                  cx={a}
                  cy={b}
                  r={hover === i ? 6 : 4.5}
                  fill={i === mainCoords.length - 1 ? "#f9df9b" : "#14171d"}
                  stroke="#f0c24a"
                  strokeWidth={2}
                />
              ))}
            </>
          ) : null}
          {points.map((p, i) => (
            <text
              key={p.month}
              x={labels && i === 0 ? pad.l - 10 : labels && i === n - 1 ? x(i) + 18 : x(i)}
              y={height - 4}
              textAnchor={labels && i === 0 ? "start" : labels && i === n - 1 ? "end" : "middle"}
              style={i === n - 1 ? { fill: "#ffffff" } : undefined}
            >
              {xLabel(i)}
            </text>
          ))}
          {hover !== null ? <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={base} stroke="rgba(255,255,255,0.14)" /> : null}
        </svg>
      ) : (
        <div style={{ height }} />
      )}
      {highlightLast && hover === null && width > 0 && main && last ? (
        <div className="s-chart-pill" style={{ right: Math.max(0, width - last[0] - 22), top: Math.max(0, last[1] - 46) }} aria-hidden>
          <strong>{longLabel(n - 1)}</strong>
          {series.map((s, si) => (
            <span key={s.id} className="inline-flex items-center gap-1.5">
              <span
                className="inline-block w-2.5"
                style={{ borderTop: si === 0 ? "2px solid var(--s-gold)" : "1px dashed rgba(255,255,255,0.6)" }}
              />
              {s.label} <b>{s.points[n - 1]?.value ?? "—"}{unit}</b>
            </span>
          ))}
          {refLine && series.length === 1 ? (
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block w-2.5" style={{ borderTop: "1px dashed rgba(255,255,255,0.6)" }} />
              {refLine.label}
            </span>
          ) : null}
        </div>
      ) : null}
      {hover !== null && width > 0 && main ? (
        <div
          className="s-chart-tip"
          style={{ left: x(hover), top: y(Math.max(...series.map((s) => s.points[hover]?.value ?? yMin))) }}
          aria-live="polite"
        >
          <strong>{longLabel(hover)}</strong>
          {series.map((s) => (
            <div key={s.id}>
              {s.label}: {s.points[hover]?.value ?? "—"}
              {s.points[hover]?.value !== null ? unit : ""}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
