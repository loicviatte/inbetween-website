"use client";

// Renders an Ask InBetween conversation: user bubbles on the right, answers with the
// orb on the left, data cards inside answers, source line and actions.

import Link from "next/link";
import { ArrowRight, Copy, Database, Lock, RotateCw, Sparkles, ThumbsDown, ThumbsUp } from "lucide-react";
import { useState } from "react";
import { showToast } from "@/lib/studio/actions";
import { STUDIO_BASE } from "@/lib/studio/constants";
import type { ChatBlock, ChatMessage } from "@/lib/studio/types";
import { Avatar, Orb, ReadinessBar } from "../ui";

const HEAT = ["rgba(240,194,74,0.18)", "rgba(240,194,74,0.42)", "rgba(240,194,74,0.7)", "#f0c24a"];

function Block({ b }: { b: ChatBlock }) {
  if (b.type === "text") {
    return (
      <p className="text-[14.5px] leading-relaxed">
        <strong className="font-semibold">{b.strong}</strong> <span className="text-[var(--s-text-2)]">{b.text}</span>
      </p>
    );
  }
  if (b.type === "bars") {
    const max = Math.max(1, ...b.rows.map((r) => r.value));
    return (
      <div className="rounded-[18px] border border-white/10 bg-black/25 p-4">
        <p className="mb-2.5 text-[13.5px] font-medium">{b.title}</p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {b.rows.map((r) => (
            <li key={r.label} className="grid items-center gap-3 text-[13.5px]" style={{ gridTemplateColumns: "140px minmax(0,1fr) 56px" }}>
              <span className="flex items-center gap-1.5 text-[var(--s-text-2)]">
                {r.private ? <Lock size={12} aria-hidden /> : null}
                {r.label}
              </span>
              <span className="block h-2 overflow-hidden rounded-full bg-white/[0.08]" aria-hidden>
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${(r.value / max) * 100}%`,
                    background: r.private
                      ? "repeating-linear-gradient(135deg, rgba(255,255,255,0.35) 0 4px, rgba(255,255,255,0.1) 4px 8px)"
                      : b.tone === "bad"
                        ? "var(--s-red-dot)"
                        : "#ffffff",
                  }}
                />
              </span>
              <span className="text-right tabular-nums">
                <strong className="font-semibold">{r.value}</strong> <span className="text-[var(--s-text-3)]">of {r.total}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (b.type === "students") {
    return (
      <div className="rounded-[18px] border border-white/10 bg-black/25 p-4">
        <p className="mb-3 flex items-center justify-between text-[13.5px] font-medium">
          {b.title}
          <Link href={b.href} className="s-link">
            Open Students <ArrowRight size={14} aria-hidden />
          </Link>
        </p>
        <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-3 p-0">
          {b.students.map((s) => (
            <li key={s.id} className="flex items-center gap-3">
              <Avatar name={s.full_name} size={30} />
              <Link href={`${STUDIO_BASE}/students/${s.id}`} className="-my-1.5 min-w-0 flex-1 truncate py-1.5 text-[14px] font-medium hover:underline">
                {s.full_name}
              </Link>
              <ReadinessBar value={s.readiness} compact />
            </li>
          ))}
        </ul>
      </div>
    );
  }
  if (b.type === "days") {
    return (
      <div className="rounded-[18px] border border-white/10 bg-black/25 p-4">
        <p className="mb-3 flex items-center justify-between text-[13.5px] font-medium">
          {b.title}
          <span className="flex items-center gap-3 text-[12.5px] font-normal text-[var(--s-text-3)]" aria-hidden>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: HEAT[0] }} /> Low
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: HEAT[3] }} /> Peak
            </span>
          </span>
        </p>
        <div className="grid grid-cols-7 gap-1.5" role="img" aria-label={`${b.title}: ${b.days.map((d) => `${d.label} ${d.value}`).join(", ")}`}>
          {b.days.map((d) => (
            <span key={d.label} className="flex flex-col items-center gap-2">
              <span className="block h-8 w-full rounded-md" style={{ background: HEAT[d.level] }} title={`${d.label}: ${d.value} sessions`} />
              <span className={d.peak ? "text-[12.5px] font-semibold text-white" : "text-[12.5px] text-[var(--s-text-3)]"}>{d.label}</span>
            </span>
          ))}
        </div>
        <p className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-[13px] text-[var(--s-text-2)]">
          <Sparkles size={13} aria-hidden className="flex-none text-[var(--s-gold)]" />
          {b.note} <strong className="font-semibold text-white">{b.note_strong}</strong>
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-2 rounded-[18px] border border-white/10 bg-black/25 p-2">
      {b.tiles.map((t) => (
        <span key={t.label} className="flex flex-col rounded-[14px] border border-white/10 bg-white/[0.03] px-3 py-2.5">
          <span className="text-[20px] font-semibold">{t.value}</span>
          <span className="text-[12.5px] text-[var(--s-text-3)]">{t.label}</span>
        </span>
      ))}
    </div>
  );
}

function Actions({ m, onRegenerate }: { m: ChatMessage; onRegenerate?: () => void }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  const plain = (m.blocks ?? []).map((b) => (b.type === "text" ? `${b.strong} ${b.text}` : "")).join("\n");
  return (
    <span className="ml-auto flex items-center gap-1">
      <button
        type="button"
        className="s-iconbtn s-iconbtn--sm s-iconbtn--flat"
        aria-label="Copy answer"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(plain);
            showToast("Answer copied");
          } catch {
            showToast("Could not copy");
          }
        }}
      >
        <Copy size={14} aria-hidden />
      </button>
      {onRegenerate ? (
        <button type="button" className="s-iconbtn s-iconbtn--sm s-iconbtn--flat" aria-label="Regenerate answer" onClick={onRegenerate}>
          <RotateCw size={14} aria-hidden />
        </button>
      ) : null}
      <button type="button" className="s-iconbtn s-iconbtn--sm s-iconbtn--flat" aria-label="Good answer" aria-pressed={vote === "up"} onClick={() => setVote(vote === "up" ? null : "up")}>
        <ThumbsUp size={14} aria-hidden className={vote === "up" ? "text-[var(--s-gold)]" : undefined} />
      </button>
      <button type="button" className="s-iconbtn s-iconbtn--sm s-iconbtn--flat" aria-label="Bad answer" aria-pressed={vote === "down"} onClick={() => setVote(vote === "down" ? null : "down")}>
        <ThumbsDown size={14} aria-hidden className={vote === "down" ? "text-[var(--s-gold)]" : undefined} />
      </button>
    </span>
  );
}

export function ChatMessages({
  messages,
  interactive,
  onRegenerate,
}: {
  messages: ChatMessage[];
  /** Pro: actions under each answer. Free example: none. */
  interactive: boolean;
  onRegenerate?: (id: string) => void;
}) {
  return (
    <ol className="m-0 flex list-none flex-col gap-5 p-0">
      {messages.map((m) =>
        m.role === "user" ? (
          <li key={m.id} className="flex justify-end">
            <p className="max-w-[80%] rounded-[22px] border border-white/10 bg-white/[0.08] px-4 py-2.5 text-[14.5px] [overflow-wrap:anywhere]">{m.text}</p>
          </li>
        ) : (
          <li key={m.id} className="flex gap-3">
            <span className="mt-0.5">
              <Orb size={26} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              {(m.blocks ?? []).map((b, i) => (
                <Block key={i} b={b} />
              ))}
              {m.source || m.followup || interactive ? (
                <div className="flex flex-wrap items-center gap-2">
                  {m.source ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/25 px-3 py-1.5 text-[12.5px] text-[var(--s-text-3)]">
                      <Database size={12} aria-hidden /> {m.source}
                    </span>
                  ) : null}
                  {m.followup ? (
                    <Link href={m.followup.href} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 text-[13px] hover:bg-white/[0.05]">
                      {m.followup.text}
                      <span className="rounded-full bg-[var(--s-gold-soft)] px-2 py-0.5 text-[12px] text-[var(--s-gold)]">{m.followup.tag}</span>
                    </Link>
                  ) : null}
                  {interactive ? <Actions m={m} onRegenerate={onRegenerate ? () => onRegenerate(m.id) : undefined} /> : null}
                </div>
              ) : null}
            </div>
          </li>
        ),
      )}
    </ol>
  );
}
