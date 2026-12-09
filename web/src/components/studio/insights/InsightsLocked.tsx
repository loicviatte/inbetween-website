// Insights on Studio Free (DST-InsightsLocked): real counts as a preview, no names,
// illustrated examples of what Pro adds, privacy, FAQ.

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CircleHelp,
  Eye,
  LayoutGrid,
  Lock,
  Shield,
  Sparkles,
  Split,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { MIN_GROUP_SIZE, PRICES, STUDIO_BASE } from "@/lib/studio/constants";
import { formatMoney, monthLong, studioShortName } from "@/lib/studio/format";
import { InfoTip } from "../controls";
import { Accordion, ButtonLink, CornerArrow, Orb, PageHeader, SharingTag } from "../ui";

export interface LockedPreview {
  studioName: string;
  month: string;
  classesWithTheme: number;
  studentsHelped: number;
  toFollowUp: number;
  bootcampEvent: string;
  bootcampCouples: number;
  sharingCoaches: number;
  totalCoaches: number;
}

function PreviewTile({
  icon: Icon,
  title,
  value,
  unit,
  foot,
  href,
}: {
  icon: LucideIcon;
  title: string;
  value: number;
  unit?: string;
  foot: string;
  href?: string;
}) {
  return (
    <div className="s-card flex flex-col gap-3" style={{ padding: 20 }}>
      <span className="flex items-center gap-3">
        <span className="s-icon-badge">
          <Icon size={14} aria-hidden />
        </span>
        <span className="flex-1 text-[15px] font-medium">{title}</span>
        {href ? (
          <Link href={href} aria-label={`About ${title}`} className="rounded-full">
            <CornerArrow />
          </Link>
        ) : null}
      </span>
      <span className="s-kpi-value">
        <span className="s-num">{value}</span>
        {unit ? <span className="s-unit">{unit}</span> : null}
      </span>
      <span className="mt-auto flex items-center gap-1.5 text-[13px] text-[var(--s-text-3)]">
        <Lock size={12} aria-hidden /> {foot}
      </span>
    </div>
  );
}

/** Small drawings, not data ("Drawings are examples, not your numbers"). */
function Drawing({ kind }: { kind: "themes" | "people" | "returning" | "brief" }) {
  const bar = (w: string, bg = "rgba(255,255,255,0.18)") => <span className="block h-1.5 rounded-full" style={{ width: w, background: bg }} />;
  return (
    <div className="mt-auto rounded-[18px] bg-black/30 p-4" aria-hidden>
      {kind === "themes" ? (
        <div className="grid grid-cols-2 gap-2">
          {[0, 1].map((i) => (
            <div key={i} className="flex flex-col gap-2 rounded-[12px] border border-white/10 bg-white/[0.04] p-3">
              {bar("40%", "rgba(255,255,255,0.12)")}
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full border" style={{ borderColor: i ? "rgba(255,255,255,0.4)" : "var(--s-gold)" }} />
                {bar("70%")}
              </span>
              {bar(i ? "55%" : "85%", i ? "rgba(255,255,255,0.3)" : "var(--s-gold)")}
            </div>
          ))}
        </div>
      ) : null}
      {kind === "people" ? (
        <div className="flex flex-col gap-3">
          {bar("70%", "rgba(255,255,255,0.12)")}
          {[0, 1].map((i) => (
            <span key={i} className="flex items-center gap-3">
              <span className="h-4 w-4 rounded-full bg-white/15" />
              {bar("45%")}
              <span className="ml-auto h-3 w-12 rounded-full border border-white/15" />
            </span>
          ))}
        </div>
      ) : null}
      {kind === "returning" ? (
        <div className="flex flex-col gap-1.5">
          {[
            ["var(--s-gold)", "rgba(240,194,74,0.7)"],
            ["rgba(240,194,74,0.55)", "rgba(240,194,74,0.45)"],
            ["rgba(240,194,74,0.25)", "rgba(240,194,74,0.35)"],
            ["rgba(240,194,74,0.45)", "var(--s-gold)"],
          ].map(([a, b], i) => (
            <span key={i} className="flex items-center gap-2">
              <span className="block h-1 w-1/4 rounded-full bg-white/15" />
              <span className="block h-2.5 flex-1 rounded-sm" style={{ background: a }} />
              <span className="block h-2.5 flex-1 rounded-sm" style={{ background: b }} />
            </span>
          ))}
        </div>
      ) : null}
      {kind === "brief" ? (
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-11 flex-col overflow-hidden rounded-[8px] border border-white/15 bg-white/10">
            <span className="h-3 bg-[var(--s-gold)]" />
            <span className="m-auto h-3 w-3 rounded-sm bg-white/30" />
          </span>
          <span className="flex flex-1 flex-col gap-2">
            {bar("70%")}
            {bar("55%")}
            {bar("80%")}
          </span>
          <span className="flex flex-col gap-2">
            <span className="block h-2 w-7 rounded-full bg-[rgba(240,194,74,0.6)]" />
            <span className="block h-2 w-7 rounded-full bg-white/15" />
            <span className="block h-2 w-7 rounded-full bg-white/15" />
          </span>
        </div>
      ) : null}
    </div>
  );
}

function AddTile({ icon: Icon, title, body, drawing }: { icon: LucideIcon; title: string; body: string; drawing: ReactNode }) {
  return (
    <div className="flex min-h-[216px] flex-col gap-3 rounded-[22px] border border-white/10 bg-black/20 p-4">
      <span className="flex items-center gap-3">
        <span className="s-icon-badge">
          <Icon size={14} aria-hidden />
        </span>
        <span className="text-[15px] font-medium">{title}</span>
      </span>
      <p className="text-[13.5px] text-[var(--s-text-2)]">{body}</p>
      {drawing}
    </div>
  );
}

export function InsightsLocked({ p }: { p: LockedPreview }) {
  const trial = `${STUDIO_BASE}/plans/checkout`;
  return (
    <>
      <PageHeader title="Insights" sub="Themes for your next group classes, who to follow up, and a monthly brief." />

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr) minmax(0,1fr)" }}>
        <section className="s-card row-span-2 flex flex-col" style={{ padding: 20 }} aria-labelledby="il-hero">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Sparkles size={14} aria-hidden />
            </span>
            <span className="text-[15px] font-medium">Studio Pro</span>
            <span className="text-[13px] text-[var(--s-text-3)]">{monthLong(p.month)}</span>
          </span>
          <div className="mt-6 flex items-start gap-6">
            <div className="min-w-0 flex-1">
              <h2 id="il-hero" className="text-[26px] font-medium leading-tight">
                Insights is ready for {p.studioName}
              </h2>
              <p className="mt-3 text-[14px] text-[var(--s-text-2)]">Already found this month. Details open with the trial.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <ButtonLink href={trial} variant="gold" iconAfter={<Sparkles size={16} aria-hidden />}>
                  Start {PRICES.studio_pro_trial_days}-day trial
                </ButtonLink>
                <ButtonLink href={`${STUDIO_BASE}/plans`} variant="outline">
                  Compare plans
                </ButtonLink>
              </div>
            </div>
            <Orb size={96} />
          </div>
          <p className="mt-auto flex items-center gap-2 border-t border-white/10 pt-4 text-[13px] text-[var(--s-text-3)]">
            <span>
              <strong className="font-semibold text-white">{formatMoney(PRICES.studio_pro_monthly)}</strong>/month after the trial · cancel anytime
            </span>
            <InfoTip>Names appear only where a coach shares lesson details. Private coaches show as counts only.</InfoTip>
          </p>
        </section>
        <PreviewTile icon={Sparkles} title="Classes with a theme" value={p.classesWithTheme} foot="One per group class type" />
        <PreviewTile icon={Users} title="Students it helps" value={p.studentsHelped} unit="students" foot="Work on these themes now" href={trial} />
        <PreviewTile icon={Users} title="To follow up" value={p.toFollowUp} unit="students" foot="With the next step for each" href={trial} />
        <PreviewTile icon={Trophy} title={`${p.bootcampEvent} bootcamp`} value={p.bootcampCouples} unit="couples" foot="Shared corrections ready" href={trial} />
      </div>

      <section className="s-card" style={{ padding: 20 }} aria-labelledby="il-adds">
        <span className="flex items-center gap-3">
          <span className="s-icon-badge">
            <LayoutGrid size={14} aria-hidden />
          </span>
          <h2 id="il-adds" className="s-card-title" style={{ fontSize: 15 }}>
            What does Pro add?
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">Drawings are examples, not your numbers</span>
        </span>
        <div className="mt-4 grid grid-cols-4 gap-4">
          <AddTile icon={Sparkles} title="Next group class themes" body="A theme for each group class, sent to students the day before." drawing={<Drawing kind="themes" />} />
          <AddTile icon={Users} title="People to act on" body="Students their coach couldn't turn around, with the next step." drawing={<Drawing kind="people" />} />
          <AddTile icon={LayoutGrid} title="Returning corrections" body="Corrections that keep coming back, by category and style." drawing={<Drawing kind="returning" />} />
          <AddTile icon={CalendarDays} title="Monthly brief" body="On the 1st: what last month's actions kept, and what to open next." drawing={<Drawing kind="brief" />} />
        </div>
        <div className="s-block mt-4 flex flex-wrap items-center gap-4">
          <span className="s-icon-badge s-icon-badge--lg">
            <Lock size={15} aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-medium">See all 4 with your real numbers</span>
            <span className="block text-[13.5px] text-[var(--s-text-3)]">Locked until the trial starts. Ask InBetween is included.</span>
          </span>
          <ButtonLink href={trial} variant="outline" iconAfter={<ArrowRight size={16} aria-hidden />}>
            Start {PRICES.studio_pro_trial_days}-day trial
          </ButtonLink>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4">
        <section className="s-card" style={{ padding: 20 }} aria-labelledby="il-whose">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Shield size={14} aria-hidden />
            </span>
            <h2 id="il-whose" className="s-card-title" style={{ fontSize: 15 }}>
              Whose data is it?
            </h2>
          </span>
          <ul className="s-rows m-0 mt-3 list-none p-0">
            {[
              { icon: Eye, t: "Each coach decides", b: `Names appear only for coaches who share. ${p.sharingCoaches} of your ${p.totalCoaches} do.`, x: null },
              { icon: Lock, t: "Counts, not people", b: "A private coach shows as numbers only.", x: <SharingTag sharing="private" /> },
              { icon: Split, t: "No one singled out", b: `Groups under ${MIN_GROUP_SIZE} merge into "Other", so no one is recognised.`, x: null },
            ].map((r) => (
              <li key={r.t} className="flex items-start gap-3 py-3">
                <span className="s-icon-badge s-icon-badge--lg">
                  <r.icon size={15} aria-hidden />
                </span>
                <span>
                  <span className="block text-[14.5px] font-medium">{r.t}</span>
                  <span className="flex flex-wrap items-center gap-x-3 text-[13.5px] text-[var(--s-text-3)]">
                    {r.b} {r.x}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="s-card" style={{ padding: 20 }} aria-labelledby="il-faq">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <CircleHelp size={14} aria-hidden />
            </span>
            <h2 id="il-faq" className="s-card-title flex-1" style={{ fontSize: 15 }}>
              Any questions?
            </h2>
            <Link href={`${STUDIO_BASE}/plans`} className="s-link">
              See all plan details <ArrowRight size={14} aria-hidden />
            </Link>
          </span>
          <div className="mt-2">
            <Accordion
              items={[
                {
                  id: "after",
                  question: "What happens after the trial?",
                  answer: `Pro continues at ${formatMoney(PRICES.studio_pro_monthly)}/month for the whole studio. If you cancel during the ${PRICES.studio_pro_trial_days} days, nothing is charged and ${studioShortName(p.studioName)} goes back to Free, with your Overview, coaches and students exactly as they are.`,
                },
                {
                  id: "coaches",
                  question: "Can coaches see Insights?",
                  answer:
                    "Insights is for the people who run the studio. Coaches keep their own dashboard with their own students, and never see another coach's students through it.",
                },
                {
                  id: "sharing",
                  question: "Does it change what coaches share?",
                  answer:
                    "No. Sharing stays each coach's own setting, and starting a trial doesn't touch it. A coach who keeps details private is still shown as counts only.",
                },
              ]}
            />
          </div>
        </section>
      </div>
    </>
  );
}
