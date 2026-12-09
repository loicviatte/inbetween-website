// Ask InBetween on Studio Free (DST-AskLocked): a clearly labelled example on a
// made-up studio, the Pro offer, and the questions it would answer.

import Link from "next/link";
import { ArrowRight, CircleHelp, Database, Eye, Lock, MicOff, WandSparkles } from "lucide-react";
import { PRICES, STUDIO_BASE } from "@/lib/studio/constants";
import { formatMoney } from "@/lib/studio/format";
import type { AskContext, Chat } from "@/lib/studio/types";
import { ButtonLink, PageHeader, ProBadge } from "../ui";
import { ChatMessages } from "./ChatMessages";

export function AskLocked({ example, ctx, studioShort }: { example: Chat; ctx: AskContext; studioShort: string }) {
  const trial = `${STUDIO_BASE}/plans/checkout`;
  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-baseline gap-x-4">
            Ask InBetween
            <span className="text-[14px] font-normal text-[var(--s-text-3)]">Ask about your studio in plain English · part of Studio Pro</span>
          </span>
        }
      />

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card flex flex-col overflow-hidden" style={{ padding: 0 }} aria-labelledby="al-conv">
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
            <span className="s-icon-badge">
              <WandSparkles size={14} aria-hidden />
            </span>
            <h2 id="al-conv" className="s-card-title" style={{ fontSize: 15 }}>
              Conversation
            </h2>
            <span className="text-[13px] text-[var(--s-text-3)]">What a Pro studio sees</span>
            <span className="ml-auto text-[13.5px] text-[var(--s-text-2)]">Example</span>
          </div>
          <div className="px-5 py-5" aria-label="Example conversation, not your data" role="region">
            <p className="mb-5 flex justify-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-dashed border-white/25 px-3 py-1 text-[12.5px] text-[var(--s-text-2)]">
                <Eye size={13} aria-hidden /> {example.title}
              </span>
            </p>
            <ChatMessages messages={example.messages} interactive={false} />
          </div>
          <div className="m-4 mt-auto rounded-[22px] border border-white/10 bg-black/30 p-2">
            <p className="flex items-center gap-2 px-2 py-2.5 text-[15px] text-[var(--s-text-3)]">
              <Lock size={15} aria-hidden /> Ask InBetween is part of Pro
            </p>
            <div className="flex items-center justify-between px-2 pb-1">
              <span className="text-[13px] text-[var(--s-text-3)]">Scope: All coaches</span>
              <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/[0.08] px-3.5 text-[13.5px] text-[var(--s-text-2)]" aria-disabled="true">
                <Lock size={13} aria-hidden /> Send
              </span>
            </div>
          </div>
          <p className="pb-4 text-center text-[13px] text-[var(--s-text-3)]">
            Try it on {studioShort}&rsquo;s own numbers.{" "}
            <Link href={trial} className="font-semibold text-white hover:underline">
              Start trial
            </Link>
          </p>
        </section>

        <div className="flex flex-col gap-4">
          <section className="s-card" style={{ padding: 20 }} aria-labelledby="al-own">
            <span className="flex items-center gap-3">
              <span className="s-icon-badge">
                <WandSparkles size={14} aria-hidden />
              </span>
              <h2 id="al-own" className="s-card-title flex-1" style={{ fontSize: 15 }}>
                Ask about your own studio
              </h2>
              <ProBadge />
            </span>
            <p className="mt-4 text-[14px] text-[var(--s-text-2)]">Answers from {studioShort}&rsquo;s lessons, practice and readiness, in seconds.</p>
            <div className="s-block mt-4">
              <p className="mb-2 text-[12.5px] text-[var(--s-text-3)]">Privacy</p>
              <ul className="m-0 flex list-none flex-col gap-2 p-0 text-[13.5px]">
                <li className="flex items-center gap-2.5">
                  <Database size={14} aria-hidden /> Studio totals only
                </li>
                <li className="flex items-center gap-2.5">
                  <Lock size={14} aria-hidden /> Private coaches appear as counts
                </li>
                <li className="flex items-center gap-2.5">
                  <MicOff size={14} aria-hidden /> Never lesson audio or transcripts
                </li>
              </ul>
            </div>
            <p className="mt-4 text-[13.5px] text-[var(--s-text-2)]">
              <strong className="font-semibold text-white">{PRICES.studio_pro_trial_days} days free</strong>, then {formatMoney(PRICES.studio_pro_monthly)}/month for the
              whole studio.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <ButtonLink href={trial} variant="gold" iconAfter={<ArrowRight size={16} aria-hidden />}>
                Start {PRICES.studio_pro_trial_days}-day trial
              </ButtonLink>
              <ButtonLink href={`${STUDIO_BASE}/plans`} variant="dark">
                Compare plans
              </ButtonLink>
            </div>
          </section>

          <section className="s-card" style={{ padding: 20 }} aria-labelledby="al-sugg">
            <span className="flex items-center gap-3">
              <span className="s-icon-badge">
                <CircleHelp size={14} aria-hidden />
              </span>
              <h2 id="al-sugg" className="s-card-title flex-1" style={{ fontSize: 15 }}>
                Suggested questions
              </h2>
              <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--s-text-3)]">
                <Lock size={12} aria-hidden /> With Pro
              </span>
            </span>
            <ul className="m-0 mt-4 flex list-none flex-col items-start gap-2 p-0">
              {ctx.suggestions.map((s) => (
                <li key={s}>
                  <span className="s-suggest gap-2" style={{ minHeight: 32, fontSize: 13, borderStyle: "dashed", color: "var(--s-text-2)" }}>
                    <Lock size={12} aria-hidden /> {s}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-4 border-t border-white/10 pt-3 text-[13.5px] text-[var(--s-text-3)]">
              Or your own: <span className="font-medium text-white">&ldquo;Who is ready for the UK Open?&rdquo;</span>
            </p>
          </section>
        </div>
      </div>
    </>
  );
}

