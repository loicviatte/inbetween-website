"use client";

// Small vertical bars, one per day (practice per weekday in an Ask InBetween answer,
// the sign-up sample chart). Tooltip on hover and focus.

import { useState } from "react";

export function MiniBars({
  label,
  bars,
  height = 96,
  unit = "",
}: {
  label: string;
  bars: { id: string; label: string; value: number; highlight?: boolean }[];
  height?: number;
  unit?: string;
}) {
  const [shown, setShown] = useState<number | null>(null);
  const max = Math.max(1, ...bars.map((b) => b.value));
  return (
    <div className="s-chart" role="group" aria-label={label}>
      <div className="flex items-end gap-2" style={{ height }}>
        {bars.map((b, i) => (
          <div key={b.id} className="relative flex h-full flex-1 items-end">
            <button
              type="button"
              aria-label={`${b.label}: ${b.value}${unit}`}
              className="block w-full border-0 p-0"
              style={{
                height: `${Math.max(4, (b.value / max) * 100)}%`,
                borderRadius: 8,
                background: b.highlight ? "var(--s-gold)" : "rgba(255,255,255,0.22)",
              }}
              onPointerEnter={() => setShown(i)}
              onPointerLeave={() => setShown(null)}
              onFocus={() => setShown(i)}
              onBlur={() => setShown(null)}
            />
            {shown === i ? (
              <div className="s-chart-tip" style={{ left: "50%", top: `${100 - (b.value / max) * 100}%` }}>
                <strong>{b.label}</strong> · {b.value}
                {unit}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2" aria-hidden>
        {bars.map((b) => (
          <span key={b.id} className="s-sub flex-1 truncate text-center">
            {b.label}
          </span>
        ))}
      </div>
    </div>
  );
}
