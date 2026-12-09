"use client";

// Studio Pro pieces in the kit: class tile, "Ready now" tile, chat bubbles with their
// data cards (coach bars, student list, day heat, tiles) and the "typing" state.

import { CalendarDays } from "lucide-react";
import { ChatMessages } from "@/components/studio/ask/ChatMessages";
import { ClassTile } from "@/components/studio/insights/InsightsNextView";
import { ReadyTile } from "@/components/studio/plans/TrialStartedView";
import { Card, Orb } from "@/components/studio/ui";
import { STUDIO_BASE } from "@/lib/studio/constants";
import type { ChatMessage, ClassTheme } from "@/lib/studio/types";

export function KitPro({ classes, answers }: { classes: ClassTheme[]; answers: [string, ChatMessage][] }) {
  const themed = classes.filter((c) => c.next_class !== null);
  const waiting = classes.find((c) => c.next_class === null);
  const max = Math.max(1, ...themed.map((c) => c.students));
  const shown = [themed[0], themed[1], waiting].filter((c): c is ClassTheme => Boolean(c));
  const messages: ChatMessage[] = answers.flatMap(([q, a], i) => [
    { id: `kq-${i}`, role: "user" as const, text: q },
    { ...a, id: `ka-${i}` },
  ]);

  return (
    <>
      <Card title="Studio Pro · class tiles" sub="Last class → Next class; the last one has not enough history yet.">
        <div className="grid grid-cols-3 gap-4">
          {shown.map((c, i) => (
            <ClassTile key={c.id} c={c} max={max} first={i === 0} />
          ))}
        </div>
      </Card>

      <Card title="Studio Pro · Ready now tile">
        <div className="grid grid-cols-3 gap-4">
          <ReadyTile icon={CalendarDays} title="Next class themes" href={`${STUDIO_BASE}/insights`} foot="Notices go out the day before">
            <span className="s-num text-[30px]">{themed.length}</span>
          </ReadyTile>
          <ReadyTile icon={CalendarDays} title="A much longer tile title that wraps onto two lines" href={`${STUDIO_BASE}/insights`} foot="Long titles keep the numbers aligned">
            <span className="s-num text-[30px]">1,234</span>
          </ReadyTile>
        </div>
      </Card>

      <Card title="Studio Pro · chat bubbles and data cards" sub="Fixture answers from the data layer: coach bars, student list, day heat, tiles.">
        <ChatMessages messages={messages} interactive />
        <p className="mt-5 flex items-center gap-3 text-[13px] text-[var(--s-text-3)]">
          <Orb size={28} />
          <span className="s-typing" aria-hidden>
            <span />
            <span />
            <span />
          </span>
          Typing state (before a demo answer)
        </p>
      </Card>
    </>
  );
}
