"use client";

// Plans & billing (DST-Plans): two plans side by side, the Premium-for-students
// calculator, the feature comparison, and what the studio sees per coach.

import Link from "next/link";
import {
  Check,
  ChevronDown,
  FileText,
  Gift,
  GraduationCap,
  LayoutGrid,
  LineChart as LineChartIcon,
  Mail,
  Minus,
  Plus,
  Shield,
  Sparkles,
  Table2,
} from "lucide-react";
import { useState } from "react";
import { showToast, studioActions } from "@/lib/studio/actions";
import { PREMIUM_CALCULATOR, PRICES, STUDIO_BASE, STYLE_LABEL, SUPPORT } from "@/lib/studio/constants";
import { coachStyleLine, formatMoney, formatNumber, monthLong, studioShortName } from "@/lib/studio/format";
import type { CoachRow, PlanState, Studio } from "@/lib/studio/types";
import { InfoTip } from "../controls";
import { Avatar, Button, ButtonLink, PageHeader, SharingTag } from "../ui";

/** The 12 lines of "Free or Pro, feature by feature". */
const FEATURES: { name: string; free: boolean }[] = [
  { name: "Overview of your coaches", free: true },
  { name: "Student readiness", free: true },
  { name: "Evolution and basic stats", free: true },
  { name: "Competitions", free: true },
  { name: `${PRICES.coach_trial_days_via_studio}-day coach trial`, free: true },
  { name: "Next class themes", free: false },
  { name: "Class notices to students", free: false },
  { name: "People to act on", free: false },
  { name: "Returning corrections", free: false },
  { name: "Monthly brief", free: false },
  { name: "Coach capacity and competition bootcamp", free: false },
  { name: "Ask InBetween", free: false },
];

export interface PlanCounts {
  coaches: number;
  students: number;
  lessons: number;
  classThemes: number;
  toFollowUp: number;
  couples: number;
  nextEvent: string;
}

function Tile({ value, label }: { value: number; label: string }) {
  return (
    <span className="flex flex-col rounded-[18px] bg-black/35 px-4 py-3">
      <span className="text-[20px] font-semibold">{formatNumber(value)}</span>
      <span className="text-[12.5px] text-[var(--s-text-3)]">{label}</span>
    </span>
  );
}

function Feature({ children, detail, icon }: { children: string; detail?: string; icon?: "gift" }) {
  return (
    <li className="flex items-start gap-3 py-1 text-[14px]">
      {icon === "gift" ? (
        <Gift size={15} aria-hidden className="mt-0.5 flex-none text-[var(--s-gold)]" />
      ) : (
        <Check size={15} aria-hidden className="mt-0.5 flex-none text-[var(--s-gold)]" />
      )}
      <span>
        <span className="font-medium">{children}</span>
        {detail ? <span className="text-[var(--s-text-3)]"> · {detail}</span> : null}
      </span>
    </li>
  );
}

export function PlansView({ studio, plan, coaches, counts }: { studio: Studio; plan: PlanState; coaches: CoachRow[]; counts: PlanCounts }) {
  const isPro = plan.tier === "studio_pro";
  const short = studioShortName(studio.name);
  const [students, setStudents] = useState(Math.max(PREMIUM_CALCULATOR.min, plan.active_students || counts.students));
  const [raw, setRaw] = useState(formatNumber(students));
  /** Set when a typed value was brought back inside the calculator's bounds. */
  const [clamped, setClamped] = useState<null | "min" | "max">(null);
  const [compare, setCompare] = useState(false);
  const total = students * PRICES.student_premium_monthly;

  const setCount = (n: number) => {
    const v = Math.max(PREMIUM_CALCULATOR.min, Math.min(PREMIUM_CALCULATOR.max, Math.round(n)));
    setClamped(n > PREMIUM_CALCULATOR.max ? "max" : n < PREMIUM_CALCULATOR.min ? "min" : null);
    setStudents(v);
    setRaw(formatNumber(v));
  };

  return (
    <>
      <PageHeader
        title="Plans & billing"
        sub={
          isPro ? (
            <>
              You&rsquo;re on <strong className="font-semibold text-white">Studio Pro</strong>, trial
              {plan.trial_days_left !== null ? `, ${plan.trial_days_left} days left` : ""}. Add Premium for students any time.
            </>
          ) : (
            <>
              You&rsquo;re on <strong className="font-semibold text-white">Studio Free</strong>. Try Pro free for {PRICES.studio_pro_trial_days} days, or add
              Premium for students.
            </>
          )
        }
        actions={
          <Button variant="dark" icon={<FileText size={16} aria-hidden />} onClick={() => showToast(isPro ? "Demo: no invoice yet, the trial is free" : "No invoices on Studio Free")}>
            Invoices
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-4">
        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="pl-free">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <LayoutGrid size={14} aria-hidden />
            </span>
            <h2 id="pl-free" className="s-card-title" style={{ fontSize: 15 }}>
              Studio Free
            </h2>
          </span>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="s-num text-[30px]">{formatMoney(PRICES.studio_free_monthly)}</span>
            <span className="text-[13.5px] text-[var(--s-text-2)]">/month, for the whole studio</span>
          </p>
          <p className="text-[13px] text-[var(--s-text-3)]">No card needed. Stay free as long as you like.</p>
          <p className="mt-4 text-[13px] text-[var(--s-text-3)]">What you get</p>
          <ul className="m-0 mt-1 list-none p-0">
            <Feature>{`Overview of your ${counts.coaches} coaches`}</Feature>
            <Feature detail="who is ready, who is behind">Student readiness</Feature>
            <Feature detail="month by month">Evolution and basic stats</Feature>
            <Feature icon="gift" detail={`instead of ${PRICES.coach_trial_days_default}, via ${short}`}>{`${PRICES.coach_trial_days_via_studio}-day coach trial`}</Feature>
          </ul>
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="mb-2 text-[13px] text-[var(--s-text-3)]">
              {short} on Free in {monthLong(studio.month)}
            </p>
            <div className="grid grid-cols-3 gap-2">
              <Tile value={counts.coaches} label="coaches" />
              <Tile value={counts.students} label="students" />
              <Tile value={counts.lessons} label="lessons" />
            </div>
          </div>
          <div className="mt-auto pt-3">
            {isPro ? (
              <Button variant="outline" className="w-full" onClick={() => showToast("Demo: nothing was sent")}>
                Switch to Free
              </Button>
            ) : (
              <span className="flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--s-border)] bg-black/30 text-[14px] text-[var(--s-text-2)]">
                Your current plan
              </span>
            )}
          </div>
        </section>

        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="pl-pro">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <LineChartIcon size={14} aria-hidden />
            </span>
            <h2 id="pl-pro" className="s-card-title" style={{ fontSize: 15 }}>
              Studio Pro
            </h2>
            <span className="text-[13px] text-[var(--s-text-3)]">Insights + Ask InBetween</span>
          </span>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="s-num text-[30px]">{formatMoney(PRICES.studio_pro_monthly)}</span>
            <span className="text-[13.5px] text-[var(--s-text-2)]">/month, for the whole studio</span>
          </p>
          <p className="text-[13px] text-[var(--s-text-3)]">
            {PRICES.studio_pro_trial_days} days free, then <strong className="font-semibold text-white">{formatMoney(PRICES.studio_pro_monthly)}/month</strong>. Cancel
            anytime.
          </p>
          <p className="mt-4 text-[13px] text-[var(--s-text-3)]">Everything in Free, plus</p>
          <ul className="m-0 mt-1 grid list-none grid-cols-2 gap-x-6 p-0">
            {["Next class themes", "Class notices to students", "People to act on", "Returning corrections", "Monthly brief", "Competition bootcamp", "Coach capacity", "Ask InBetween"].map(
              (f) => (
                <Feature key={f}>{f}</Feature>
              ),
            )}
          </ul>
          <div className="mt-4 border-t border-white/10 pt-4">
            <p className="mb-2 text-[13px] text-[var(--s-text-3)]">{isPro ? `Open now for ${short}` : `Already waiting for ${short}`}</p>
            <div className="grid grid-cols-3 gap-2">
              <Tile value={counts.classThemes} label="class themes" />
              <Tile value={counts.toFollowUp} label="to follow up" />
              <Tile value={counts.couples} label={`couples, ${counts.nextEvent}`} />
            </div>
          </div>
          <div className="mt-auto pt-3">
            {isPro ? (
              <span className="flex min-h-11 w-full items-center justify-center rounded-full border border-[var(--s-border)] bg-black/30 text-[14px] text-[var(--s-text-2)]">
                Your current plan{plan.trial_days_left !== null ? ` · trial, ${plan.trial_days_left} days left` : ""}
              </span>
            ) : (
              <ButtonLink href={`${STUDIO_BASE}/plans/checkout`} variant="gold" className="w-full" icon={<Sparkles size={16} aria-hidden />}>
                Start {PRICES.studio_pro_trial_days}-day trial
              </ButtonLink>
            )}
          </div>
        </section>
      </div>

      <section className="s-card" style={{ padding: 20 }} aria-labelledby="pl-premium">
        <span className="flex items-center gap-3">
          <span className="s-icon-badge">
            <GraduationCap size={14} aria-hidden />
          </span>
          <h2 id="pl-premium" className="s-card-title" style={{ fontSize: 15 }}>
            Should every student get Premium?
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">Add-on for Free or Pro</span>
        </span>
        <div className="mt-4 grid gap-6" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr)" }}>
          <div className="flex flex-col">
            <p className="text-[19px] font-medium leading-snug">
              The studio pays{" "}
              <span className="rounded-md bg-[var(--s-gold-soft)] px-1.5 text-[var(--s-gold)]">{formatMoney(PRICES.student_premium_monthly)}</span> per active
              student per month, and every {short} student goes Premium.
            </p>
            <p className="mt-4 text-[13px] text-[var(--s-text-3)]">What students get</p>
            <ul className="m-0 mt-1 list-none p-0">
              <Feature>The pre-competition revision plan</Feature>
              <Feature>Every Premium feature of the student app</Feature>
            </ul>
            <div className="mt-auto flex items-start gap-3 rounded-[18px] border border-dashed border-white/20 px-4 py-3">
              <Gift size={16} aria-hidden className="mt-0.5 flex-none text-[var(--s-gold)]" />
              <span className="text-[13.5px]">
                <span className="block font-medium">Offer it as a sign-up perk</span>
                <span className="text-[var(--s-text-2)]">&ldquo;Join {short}, InBetween Premium included.&rdquo;</span>
              </span>
            </div>
          </div>

          <div className="s-block flex flex-col gap-3" style={{ padding: 20 }}>
            <p className="flex items-baseline justify-between text-[14px]">
              <label htmlFor="premium-count" className="font-medium">
                Active students
              </label>
              <span className="text-[13px] text-[var(--s-text-3)]">
                {short} today: <strong className="font-semibold text-white">{counts.students}</strong>
              </span>
            </p>
            <div className="flex items-center gap-2 rounded-full border border-[var(--s-border)] bg-black/30 p-1.5">
              <button type="button" className="s-iconbtn s-iconbtn--sm" aria-label="One student fewer" onClick={() => setCount(students - 1)} disabled={students <= PREMIUM_CALCULATOR.min}>
                <Minus size={15} aria-hidden />
              </button>
              <input
                id="premium-count"
                inputMode="numeric"
                className="min-w-0 flex-1 border-0 bg-transparent text-center text-[18px] font-semibold outline-none"
                value={raw}
                aria-describedby="premium-hint"
                onChange={(e) => {
                  const digits = e.target.value.replace(/[^\d]/g, "").slice(0, 6);
                  setRaw(digits);
                  const n = Number(digits);
                  setClamped(digits && n > PREMIUM_CALCULATOR.max ? "max" : digits && n < PREMIUM_CALCULATOR.min ? "min" : null);
                  if (digits) setStudents(Math.max(PREMIUM_CALCULATOR.min, Math.min(PREMIUM_CALCULATOR.max, n)));
                }}
                onBlur={() => setCount(Number(raw.replace(/[^\d]/g, "")) || PREMIUM_CALCULATOR.min)}
              />
              <button type="button" className="s-iconbtn s-iconbtn--sm" aria-label="One student more" onClick={() => setCount(students + 1)} disabled={students >= PREMIUM_CALCULATOR.max}>
                <Plus size={15} aria-hidden />
              </button>
            </div>
            <p id="premium-hint" className="text-center text-[12.5px] text-[var(--s-text-3)]" aria-live="polite">
              {clamped === "max"
                ? `Up to ${formatNumber(PREMIUM_CALCULATOR.max)} students here. Contact us for more.`
                : clamped === "min"
                  ? `At least ${PREMIUM_CALCULATOR.min} student.`
                  : `Type any number from ${PREMIUM_CALCULATOR.min} to ${formatNumber(PREMIUM_CALCULATOR.max)}.`}
            </p>
            <div className="mt-1 border-t border-white/10 pt-3">
              <p className="flex justify-between text-[13px] text-[var(--s-text-3)]">
                <span>
                  {formatMoney(PRICES.student_premium_monthly)} × {formatNumber(students)} students
                </span>
                <span>per month</span>
              </p>
              <p className="mt-1 flex flex-wrap items-baseline justify-between gap-2" aria-live="polite">
                <span className="text-[14px] text-[var(--s-text-2)]">Premium total</span>
                <span className="flex items-baseline gap-1.5">
                  <span className="s-num text-[34px]">{formatMoney(total, { decimals: true })}</span>
                  <span className="text-[13px] text-[var(--s-text-3)]">/month</span>
                </span>
              </p>
            </div>
            <Button variant="white" icon={<Plus size={16} aria-hidden />} onClick={() => studioActions.offerPremium([])}>
              Add Premium for students
            </Button>
          </div>
        </div>
      </section>

      <section className="s-card" style={{ padding: 20 }} aria-labelledby="pl-compare">
        <span className="flex items-center gap-3">
          <span className="s-icon-badge">
            <Table2 size={14} aria-hidden />
          </span>
          <h2 id="pl-compare" className="s-card-title" style={{ fontSize: 15 }}>
            Free or Pro, feature by feature
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">{FEATURES.length} features</span>
        </span>
        <button
          type="button"
          aria-expanded={compare}
          aria-controls="pl-compare-table"
          className="mt-4 flex min-h-11 w-full items-center justify-between border-t border-white/10 pt-3 text-left text-[14px] font-medium"
          onClick={() => setCompare((c) => !c)}
        >
          {compare ? "Hide the full comparison" : "Show the full comparison"}
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15">
            <ChevronDown size={15} aria-hidden style={{ transform: compare ? "rotate(180deg)" : undefined }} />
          </span>
        </button>
        {compare ? (
          <table id="pl-compare-table" className="mt-2 w-full text-[14px]">
            <caption className="s-sr-only">Features of Studio Free and Studio Pro</caption>
            <thead>
              <tr className="text-[12.5px] text-[var(--s-text-3)]">
                <th className="py-2 text-left font-normal">Feature</th>
                <th className="w-32 py-2 text-center font-normal">Free</th>
                <th className="w-32 py-2 text-center font-normal">Pro</th>
              </tr>
            </thead>
            <tbody>
              {FEATURES.map((f) => (
                <tr key={f.name} className="border-t border-white/[0.07]">
                  <td className="py-2.5">{f.name}</td>
                  <td className="text-center">
                    {f.free ? <Check size={16} aria-label="Included" className="inline text-[var(--s-gold)]" /> : <span className="text-[var(--s-text-3)]" aria-label="Not included">—</span>}
                  </td>
                  <td className="text-center">
                    <Check size={16} aria-label="Included" className="inline text-[var(--s-gold)]" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </section>

      <section className="s-card" style={{ padding: "20px 24px 12px" }} aria-labelledby="pl-percoach">
        <span className="flex items-center gap-3">
          <span className="s-icon-badge">
            <Shield size={14} aria-hidden />
          </span>
          <h2 id="pl-percoach" className="s-card-title" style={{ fontSize: 15 }}>
            What do you see per coach?
          </h2>
          <span className="text-[13px] text-[var(--s-text-3)]">Your plan never changes this</span>
          <span className="ml-auto">
            <InfoTip>Each coach decides in their own app. Pro adds Insights, never more access to a coach&apos;s lessons.</InfoTip>
          </span>
        </span>
        <table className="s-table mt-3">
          <caption className="s-sr-only">What the studio sees for each coach</caption>
          <thead>
            <tr>
              <th>Coach</th>
              <th>Style · students</th>
              <th data-align="right">What you see</th>
            </tr>
          </thead>
          <tbody>
            {coaches.map((c) => (
              <tr key={c.id}>
                <td>
                  <span className="flex items-center gap-3">
                    <Avatar name={c.full_name} size={36} />
                    <span className="s-cell-name">{c.full_name}</span>
                  </span>
                </td>
                <td data-muted="true">
                  {coachStyleLine(
                    c.styles.map((s) => STYLE_LABEL[s]),
                    c.focus_group,
                  )}{" "}
                  · <strong className="font-semibold text-white">{c.student_count}</strong> students
                </td>
                <td data-align="right">
                  <SharingTag sharing={c.sharing} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <p className="flex items-center justify-between px-1 text-[13px] text-[var(--s-text-3)]">
        Prices in GBP, billed monthly.
        <Link href={`mailto:${SUPPORT.email}?subject=Billing`} className="-my-2 inline-flex min-h-8 items-center gap-2 py-2 font-semibold text-white hover:underline">
          <Mail size={14} aria-hidden /> Billing questions? Contact us
        </Link>
      </p>
    </>
  );
}
