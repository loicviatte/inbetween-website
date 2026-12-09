"use client";

// After the trial starts (DST-TrialStarted): what is open now, a note to send coaches,
// and what happens next.

import Link from "next/link";
import { ArrowRight, CalendarDays, Check, Copy, MessageCircle, Sparkles, Users, type LucideIcon } from "lucide-react";
import { showToast } from "@/lib/studio/actions";
import { PRICES, STUDIO_BASE, TRIAL_REMINDER_DAYS_BEFORE } from "@/lib/studio/constants";
import { dayMonth, firstName, formatMoney } from "@/lib/studio/format";
import type { CoachRow, Studio } from "@/lib/studio/types";
import { InfoTip } from "../controls";
import { Avatar, ButtonLink, CornerArrow, Orb } from "../ui";
import { addDays } from "./CheckoutView";

export function ReadyTile({ icon: Icon, title, href, children, foot }: { icon: LucideIcon; title: string; href: string; children: React.ReactNode; foot: string }) {
  return (
    <Link href={href} className="flex min-h-[146px] flex-col gap-3 rounded-[22px] border border-white/10 bg-black/25 p-4 hover:border-white/25">
      <span className="flex min-h-[2lh] items-start gap-3">
        <span className="s-icon-badge">
          <Icon size={14} aria-hidden />
        </span>
        <span className="min-w-0 flex-1 text-[14.5px] font-medium">{title}</span>
        <CornerArrow />
      </span>
      <span className="flex min-w-0 flex-wrap items-baseline gap-x-2 [overflow-wrap:anywhere]">{children}</span>
      <span className="mt-auto text-[13px] text-[var(--s-text-3)]">{foot}</span>
    </Link>
  );
}

export function TrialStartedView({
  studio,
  coaches,
  classThemes,
  toFollowUp,
  nextBrief,
}: {
  studio: Studio;
  coaches: CoachRow[];
  classThemes: number;
  toFollowUp: number;
  nextBrief: string;
}) {
  const start = studio.as_of;
  const end = addDays(start, PRICES.studio_pro_trial_days);
  const reminder = addDays(end, -TRIAL_REMINDER_DAYS_BEFORE);
  const owner = firstName(studio.owner.full_name);
  const note = `Hi all, we've started a ${PRICES.studio_pro_trial_days}-day trial of InBetween Studio Pro. It works from studio totals only: your lessons, recordings and sharing settings stay exactly as they are. ${owner}`;

  return (
    <>
      <section className="s-card s-card--warm flex items-center gap-6 overflow-hidden" style={{ padding: 32 }} aria-labelledby="ts-hero">
        <div className="min-w-0 flex-1">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[var(--s-gold)] text-[var(--s-on-gold)]">
            <Check size={18} strokeWidth={2.6} aria-hidden />
          </span>
          <h1 id="ts-hero" className="s-page-title mt-4">
            Studio Pro is on
          </h1>
          <p className="mt-2 text-[15px] text-[var(--s-text-2)]">
            Your {PRICES.studio_pro_trial_days}-day trial runs until{" "}
            <strong className="font-semibold text-white">
              {dayMonth(end)} {new Date(end).getUTCFullYear()}
            </strong>
            .
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <ButtonLink href={`${STUDIO_BASE}/insights`} variant="gold" iconAfter={<ArrowRight size={16} aria-hidden />}>
              Open Insights
            </ButtonLink>
            <ButtonLink href={`${STUDIO_BASE}/plans`} variant="outline">
              Manage plan
            </ButtonLink>
          </div>
        </div>
        <span className="mr-10">
          <Orb size={112} />
        </span>
      </section>

      <section className="s-card" style={{ padding: 20 }} aria-labelledby="ts-ready">
        <span className="flex items-center gap-3">
          <span className="s-icon-badge">
            <Sparkles size={14} aria-hidden />
          </span>
          <h2 id="ts-ready" className="s-card-title" style={{ fontSize: 15 }}>
            Ready now
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">Found in October&rsquo;s lessons</span>
        </span>
        <div className="mt-4 grid grid-cols-4 gap-3">
          <ReadyTile icon={Sparkles} title="Next class themes" href={`${STUDIO_BASE}/insights`} foot="Notices go out the day before">
            <span className="s-num text-[30px]">{classThemes}</span>
          </ReadyTile>
          <ReadyTile icon={Users} title="People to act on" href={`${STUDIO_BASE}/insights#people`} foot="With the next step for each">
            <span className="s-num text-[30px]">{toFollowUp}</span>
          </ReadyTile>
          <ReadyTile icon={CalendarDays} title="Monthly brief" href={`${STUDIO_BASE}/insights?tab=month`} foot="What last month's actions kept">
            <span className="s-num text-[30px]">{new Date(nextBrief).getUTCDate()}</span>
            <span className="text-[14px] text-[var(--s-text-2)]">{dayMonth(nextBrief).split(" ")[1]}</span>
          </ReadyTile>
          <ReadyTile icon={MessageCircle} title="Ask InBetween" href={`${STUDIO_BASE}/ask?q=${encodeURIComponent("Who is behind right now?")}`} foot="Answers from studio totals">
            <span className="text-[18px] font-medium">&ldquo;Who is behind right now?&rdquo;</span>
          </ReadyTile>
        </div>
      </section>

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,1.7fr) minmax(320px,1fr)" }}>
        <section className="s-card" style={{ padding: 20 }} aria-labelledby="ts-tell">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Users size={14} aria-hidden />
            </span>
            <h2 id="ts-tell" className="s-card-title" style={{ fontSize: 15 }}>
              Tell your coaches
            </h2>
            <span className="text-[13px] text-[var(--s-text-3)]">Nothing changes for them</span>
            <InfoTip>Their lessons, sharing choices and students stay as they are. Pro only adds views for the studio.</InfoTip>
          </span>
          <blockquote className="mt-4 rounded-[18px] border-l-2 border-[var(--s-gold)] bg-black/35 px-4 py-3.5 text-[14px] leading-relaxed">{note}</blockquote>
          <p className="mt-4 text-[13px] text-[var(--s-text-3)]">Goes to your {coaches.length} coaches</p>
          <ul className="m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
            {coaches.map((c) => (
              <li key={c.id} className="inline-flex items-center gap-2 rounded-full border border-white/15 py-1 pl-1 pr-3 text-[13.5px]">
                <Avatar name={c.full_name} size={26} />
                {c.full_name}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-4">
            <button
              type="button"
              className="s-btn s-btn--outline s-btn--sm"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(note);
                  showToast("Note copied");
                } catch {
                  showToast("Could not copy");
                }
              }}
            >
              <Copy size={14} aria-hidden /> Copy note
            </button>
            <Link href={`${STUDIO_BASE}/settings#privacy`} className="s-link">
              Coach privacy settings <ArrowRight size={14} aria-hidden />
            </Link>
          </div>
        </section>

        <section className="s-card" style={{ padding: 20 }} aria-labelledby="ts-next">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <CalendarDays size={14} aria-hidden />
            </span>
            <h2 id="ts-next" className="s-card-title" style={{ fontSize: 15 }}>
              What happens next
            </h2>
          </span>
          <ol className="relative m-0 mt-4 flex list-none flex-col gap-5 p-0 pl-9">
            <span aria-hidden className="absolute bottom-6 left-[11px] top-6 w-px bg-white/15" />
            {[
              { when: `Today · ${dayMonth(start)}`, title: "Trial started", body: "Insights and Ask InBetween are open", done: true },
              { when: dayMonth(reminder), title: "Reminder email", body: `To ${studio.owner.email}`, done: false },
              {
                when: dayMonth(end),
                title: `First charge ${formatMoney(PRICES.studio_pro_monthly, { decimals: true })}`,
                body: "Only if you keep Pro",
                done: false,
              },
            ].map((s) => (
              <li key={s.title} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-9 top-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full"
                  style={s.done ? { background: "var(--s-gold)", color: "var(--s-on-gold)" } : { border: "1px solid rgba(255,255,255,0.25)", background: "#14171d" }}
                >
                  {s.done ? <Check size={13} strokeWidth={3} /> : null}
                </span>
                <p className="text-[12.5px] text-[var(--s-text-3)]">{s.when}</p>
                <p className="text-[14.5px] font-medium">{s.title}</p>
                <p className="s-truncate text-[13px] text-[var(--s-text-3)]">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </>
  );
}
