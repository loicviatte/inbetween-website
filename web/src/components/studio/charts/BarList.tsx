// Horizontal bars, one per item (coach capacity, answers in Ask InBetween…).
// An item can be private: it shows its label and "Private", never a value.

import { Lock } from "lucide-react";
import type { ReactNode } from "react";

export interface BarItem {
  id: string;
  label: string;
  /** null = no value to show (private coach, no data). */
  value: number | null;
  /** Text shown at the end of the bar, e.g. "86 %" or "46 lessons". */
  display: ReactNode;
  tone?: "gold" | "muted";
  private?: boolean;
}

export function BarList({ items, max, label }: { items: BarItem[]; max: number; label: string }) {
  return (
    <ul className="m-0 flex list-none flex-col gap-3.5 p-0" aria-label={label}>
      {items.map((it) => (
        <li key={it.id} className="grid items-center gap-x-3 gap-y-1.5" style={{ gridTemplateColumns: "minmax(0,1fr) auto" }}>
          <span className="s-truncate text-[13.5px] text-[var(--s-text-2)]">{it.label}</span>
          <span className="text-right text-[13px] tabular-nums">
            {it.private ? (
              <span className="inline-flex items-center gap-1 text-[var(--s-text-3)]">
                <Lock size={12} aria-hidden /> Private
              </span>
            ) : (
              it.display
            )}
          </span>
          <span className="s-bar-track col-span-2" aria-hidden>
            {it.value !== null && !it.private ? (
              <span
                className={`s-bar-fill ${it.tone === "muted" ? "s-bar-fill--muted" : ""}`}
                style={{ width: `${Math.max(2, Math.min(100, (it.value / Math.max(1, max)) * 100))}%` }}
              />
            ) : null}
          </span>
        </li>
      ))}
    </ul>
  );
}
