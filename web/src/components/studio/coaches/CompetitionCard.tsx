// "Competitions" card on coach and student pages: the next event and its entries.

import Link from "next/link";
import { Trophy } from "lucide-react";
import type { ReactNode } from "react";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { dayMonth, daysUntil } from "@/lib/studio/format";
import type { CompetitionEvent, IsoDate } from "@/lib/studio/types";
import { CornerArrow, MoreLink } from "../ui";

export function eventWhen(event: CompetitionEvent, asOf: IsoDate): string {
  const d = daysUntil(event.date, asOf);
  return `${dayMonth(event.date)} · ${d === 0 ? "today" : d === 1 ? "tomorrow" : `in ${d} days`}`;
}

export function CompetitionCard({
  event,
  asOf,
  meta,
  children,
}: {
  event: CompetitionEvent | null;
  asOf: IsoDate;
  /** Replaces "in N days" after the date, e.g. "2 couples entered". */
  meta?: string;
  children?: ReactNode;
}) {
  return (
    <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="comp-card">
      <div className="flex items-center gap-3">
        <span className="s-icon-badge">
          <Trophy size={14} aria-hidden />
        </span>
        <h2 id="comp-card" className="s-card-title flex-1" style={{ fontSize: 15 }}>
          Competitions
        </h2>
        <Link href={`${STUDIO_BASE}/competitions`} aria-label="Open competitions" className="rounded-full">
          <CornerArrow />
        </Link>
      </div>
      {event ? (
        <p className="mt-4 flex flex-wrap items-baseline gap-x-2.5">
          <span className="text-[19px] font-medium">{event.name}</span>
          <span className="text-[13px] text-[var(--s-text-3)]">{meta ? `${dayMonth(event.date)} · ${meta}` : eventWhen(event, asOf)}</span>
        </p>
      ) : null}
      <div className="mt-2">{children}</div>
      <div className="mt-auto pt-3">
        <MoreLink href={`${STUDIO_BASE}/competitions`}>All competitions</MoreLink>
      </div>
    </section>
  );
}
