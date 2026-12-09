"use client";

// Studio set-up, three steps (DST-SetupStudio, DST-SetupCoaches, DST-SetupPlan).
// Answers live in OnboardingShell (this tab only). Invites and plan choices are demo actions.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Eye, Gift, House, LayoutGrid, Lock, MapPin, Plus, Shield, Sparkles, Users, X } from "lucide-react";
import { useState } from "react";
import { run, studioActions } from "@/lib/studio/actions";
import { createStudio } from "@/lib/studio/server-actions";
import { PRICES, SETUP_OPTIONS, STUDIO_BASE } from "@/lib/studio/constants";
import { dayMonth, formatMoney, studioShortName } from "@/lib/studio/format";
import type { Studio } from "@/lib/studio/types";
import { CheckPill, Chip, InfoTip, Segmented, Select, Switch } from "../controls";
import { Avatar, Button, ButtonLink, PageHeader } from "../ui";
import { Stepper, useSetup } from "./OnboardingShell";

function CardHead({ icon: Icon, title, meta, info }: { icon: typeof House; title: string; meta?: string; info?: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className="s-icon-badge">
        <Icon size={14} aria-hidden />
      </span>
      <h2 className="s-card-title" style={{ fontSize: 15 }}>
        {title}
      </h2>
      {meta ? <span className="text-[13px] text-[var(--s-text-2)]">{meta}</span> : null}
      {info ? (
        <span className="ml-auto">
          <InfoTip>{info}</InfoTip>
        </span>
      ) : null}
    </span>
  );
}

const asOptions = (labels: string[]) => labels.map((l, i) => ({ value: String(i), label: l }));

// ---------------------------------------------------------------- 1 · Studio

export function SetupStudio() {
  const router = useRouter();
  const { state, set } = useSetup();
  const [errors, setErrors] = useState<{ name?: string; city?: string }>({});

  const [busy, setBusy] = useState(false);
  const next = async () => {
    const e: typeof errors = {};
    if (!state.studioName.trim()) e.name = "Give your studio a name.";
    if (!state.city.trim()) e.city = "Add the city.";
    setErrors(e);
    if (Object.keys(e).length || busy) return;
    setBusy(true);
    // Signed in: creates the studio (the owner becomes its owner). Demo: a toast.
    const status = await run(createStudio({ name: state.studioName.trim(), city: state.city.trim(), tags: state.styles }));
    setBusy(false);
    if (status === "error") return;
    router.push(`${STUDIO_BASE}/setup/coaches`);
  };

  return (
    <>
      <Stepper current={1} />
      <PageHeader title="Your studio" sub="The basics for your overview and class ideas. About a minute." />
      <div className="grid items-start gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(300px,1fr)" }}>
        <section className="s-card flex flex-col gap-5" style={{ padding: 24 }} aria-label="Studio details">
          <CardHead icon={House} title="Studio details" />
          <div className="grid grid-cols-2 gap-4">
            <div className="s-field">
              <label htmlFor="ss-name" className="s-label" style={{ color: "#fff" }}>
                Studio name
              </label>
              <input
                id="ss-name"
                className="s-input"
                value={state.studioName}
                onChange={(e) => set({ studioName: e.target.value })}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "ss-name-err" : undefined}
              />
              {errors.name ? (
                <span id="ss-name-err" className="s-field-error">
                  {errors.name}
                </span>
              ) : null}
            </div>
            <div className="s-field">
              <label htmlFor="ss-city" className="s-label" style={{ color: "#fff" }}>
                City
              </label>
              <input
                id="ss-city"
                className="s-input"
                value={state.city}
                onChange={(e) => set({ city: e.target.value })}
                aria-invalid={errors.city ? true : undefined}
                aria-describedby={errors.city ? "ss-city-err" : undefined}
              />
              {errors.city ? (
                <span id="ss-city-err" className="s-field-error">
                  {errors.city}
                </span>
              ) : null}
            </div>
          </div>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-2 text-[13px] font-medium">Styles taught</legend>
            <div className="flex flex-wrap gap-2">
              {SETUP_OPTIONS.styles.map((s) => (
                <CheckPill
                  key={s}
                  checked={state.styles.includes(s)}
                  onChange={(on) => set({ styles: on ? [...state.styles, s] : state.styles.filter((x) => x !== s) })}
                >
                  {s}
                </CheckPill>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium">
                Coaches, including you <InfoTip>Rough is fine. You invite each coach in the next step.</InfoTip>
              </p>
              <Segmented
                label="Coaches, including you"
                className="flex w-full [&>button]:flex-1"
                value={String(state.coachesRange)}
                onChange={(v) => set({ coachesRange: Number(v) })}
                options={asOptions(SETUP_OPTIONS.coaches)}
              />
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium">Students, roughly</p>
              <Segmented
                label="Students, roughly"
                className="flex w-full [&>button]:flex-1"
                value={String(state.studentsRange)}
                onChange={(v) => set({ studentsRange: Number(v) })}
                options={asOptions(SETUP_OPTIONS.students)}
              />
            </div>
          </div>
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-[13px] font-medium">
              How students book today <span className="font-normal text-[var(--s-text-2)]">(optional)</span>
              <InfoTip>Helps us word class notices. Nothing is connected to your booking tool.</InfoTip>
            </p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="How students book today">
              {SETUP_OPTIONS.booking.map((b) => (
                <Chip key={b} pressed={state.booking === b} onClick={() => set({ booking: state.booking === b ? null : b })}>
                  {b}
                </Chip>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/10 pt-5">
            <ButtonLink href={`${STUDIO_BASE}/signup`} variant="outline" icon={<ArrowLeft size={16} aria-hidden />}>
              Back
            </ButtonLink>
            <Button variant="gold" iconAfter={<ArrowRight size={16} aria-hidden />} onClick={next}>
              Continue
            </Button>
          </div>
        </section>

        <aside className="s-card" style={{ padding: 20 }} aria-label="Preview, top of your dashboard" aria-live="polite">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Eye size={14} aria-hidden />
            </span>
            <span className="text-[15px] font-medium">Preview</span>
            <span className="ml-auto text-[13px] text-[var(--s-text-2)]">Top of your dashboard</span>
          </span>
          <div className="mt-4 flex items-center gap-3 rounded-[18px] bg-black/35 p-4">
            <Avatar name={state.studioName || "Studio"} size={48} studio />
            <span className="min-w-0">
              <span className="s-truncate block text-[15px] font-medium">{state.studioName || "Your studio"}</span>
              <span className="inline-flex items-center gap-1 text-[13px] text-[var(--s-text-2)]">
                <MapPin size={12} aria-hidden /> {state.city || "City"}
              </span>
            </span>
          </div>
          <dl className="m-0 mt-4 flex flex-col gap-3 text-[14px]">
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--s-text-2)]">Styles</dt>
              <dd className="m-0 text-right">{state.styles.length ? state.styles.join(", ") : "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--s-text-2)]">Coaches</dt>
              <dd className="m-0">{SETUP_OPTIONS.coaches[state.coachesRange]}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-[var(--s-text-2)]">Students</dt>
              <dd className="m-0">
                {state.studentsRange === 0 || state.studentsRange === 3
                  ? SETUP_OPTIONS.students[state.studentsRange]
                  : `About ${SETUP_OPTIONS.students_estimate[state.studentsRange]}`}
              </dd>
            </div>
          </dl>
          <p className="mt-4 border-t border-white/10 pt-4 text-[13px] text-[var(--s-text-2)]">No student names here. You can change this later in Settings.</p>
        </aside>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- 2 · Coaches

export function SetupCoaches({ studio }: { studio: Studio }) {
  const router = useRouter();
  const { state, set } = useSetup();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const short = studioShortName((state.studioName || studio.name));
  const filled = state.invites.filter((i) => i.email.trim());
  const styleOptions = SETUP_OPTIONS.coach_styles.map((s) => ({ value: s, label: s }));

  const update = (id: string, patch: Partial<(typeof state.invites)[number]>) =>
    set({ invites: state.invites.map((i) => (i.id === id ? { ...i, ...patch } : i)) });

  const send = async () => {
    const e: Record<string, string> = {};
    for (const i of state.invites) if (i.email.trim() && !/^\S+@\S+\.\S+$/.test(i.email)) e[i.id] = "Enter a full email address.";
    setErrors(e);
    if (Object.keys(e).length) return;
    if (filled.length) {
      const status = await studioActions.inviteCoaches(filled.map((i) => i.email));
      if (status === "error") return;
    }
    router.push(`${STUDIO_BASE}/setup/plan`);
  };

  return (
    <>
      <Stepper current={2} />
      <PageHeader title="Invite your coaches" sub="Each coach joins with their own account and decides what you see." />
      <div className="grid items-start gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(300px,1fr)" }}>
        <section className="s-card flex flex-col gap-3" style={{ padding: 24 }} aria-label="Coaches">
          <CardHead
            icon={Users}
            title="Coaches"
            meta={`${state.invites.length + 1} coaches · ${filled.length} ${filled.length === 1 ? "invite" : "invites"} to send`}
          />
          <div className="grid gap-3 px-1 pt-2 text-[13px] text-[var(--s-text-2)]" style={{ gridTemplateColumns: "36px minmax(0,1fr) minmax(0,1.3fr) 140px 32px" }} aria-hidden>
            <span />
            <span>Name</span>
            <span>Email</span>
            <span>Main style</span>
            <span />
          </div>
          <div className="grid items-center gap-3 border-t border-white/10 px-1 pt-3" style={{ gridTemplateColumns: "36px minmax(0,1fr) minmax(0,1.3fr) 140px 32px" }}>
            <Avatar name={studio.owner.full_name} size={36} />
            <span className="flex items-center gap-2 text-[14.5px] font-medium">
              {studio.owner.full_name}
              <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[12px] font-normal text-[var(--s-text-2)]">You</span>
            </span>
            <span className="s-truncate text-[13.5px] text-[var(--s-text-2)]">{studio.owner.email}</span>
            <Select label="Your main style" hideLabel value={state.myStyle} onChange={(v) => set({ myStyle: v })} options={styleOptions} />
            <span />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-black/35 px-4 py-3">
            <span className="flex items-center gap-1.5 text-[14px] font-medium">
              What you share from your own lessons
              <InfoTip>Your choice as a coach, like every other coach. Change it any time in the app.</InfoTip>
            </span>
            <Segmented
              label="What you share from your own lessons"
              value={state.mySharing}
              onChange={(v) => set({ mySharing: v })}
              options={[
                { value: "shares_details", label: "Share details" },
                { value: "counts_only", label: "Counts only" },
              ]}
            />
          </div>
          {state.invites.map((i, n) => (
            <div key={i.id} className="grid items-start gap-3 border-b border-white/[0.07] px-1 pb-3" style={{ gridTemplateColumns: "36px minmax(0,1fr) minmax(0,1.3fr) 140px 32px" }}>
              <span className="mt-1">
                <Avatar name={i.name.trim() ? i.name : null} size={36} />
              </span>
              <input className="s-input" aria-label={`Coach ${n + 1} name`} placeholder="Name" value={i.name} onChange={(e) => update(i.id, { name: e.target.value })} />
              <span className="flex flex-col gap-1">
                <input
                  className="s-input"
                  type="email"
                  aria-label={`Coach ${n + 1} email`}
                  placeholder="coach@email.com"
                  value={i.email}
                  onChange={(e) => update(i.id, { email: e.target.value })}
                  aria-invalid={errors[i.id] ? true : undefined}
                />
                {errors[i.id] ? <span className="s-field-error">{errors[i.id]}</span> : null}
              </span>
              <Select label={`Coach ${n + 1} main style`} hideLabel value={i.style} onChange={(v) => update(i.id, { style: v })} options={styleOptions} />
              <button
                type="button"
                className="s-iconbtn s-iconbtn--sm s-iconbtn--flat mt-1"
                aria-label={`Remove ${i.name || `coach ${n + 1}`}`}
                onClick={() => set({ invites: state.invites.filter((x) => x.id !== i.id) })}
              >
                <X size={16} aria-hidden />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="flex min-h-12 items-center justify-center gap-2 rounded-[18px] border border-dashed border-white/25 text-[14px] text-[var(--s-text-2)] hover:bg-white/[0.04] hover:text-white"
            onClick={() => set({ invites: [...state.invites, { id: `new-${Date.now()}`, name: "", email: "", style: SETUP_OPTIONS.coach_styles[0] }] })}
          >
            <Plus size={16} aria-hidden /> Add another coach
          </button>
          <p className="flex items-center gap-3 rounded-[18px] bg-[rgba(240,194,74,0.14)] px-4 py-3 text-[14px]">
            <Gift size={16} aria-hidden className="text-[var(--s-gold)]" />
            <span className="flex-1">
              <strong className="font-semibold">{PRICES.coach_trial_days_via_studio} days free</strong> for coaches who join through {short}
            </span>
            <InfoTip>{`Instead of ${PRICES.coach_trial_days_default}. Coaches pay nothing to join your studio.`}</InfoTip>
          </p>
          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-5">
            <ButtonLink href={`${STUDIO_BASE}/setup/studio`} variant="outline" icon={<ArrowLeft size={16} aria-hidden />}>
              Back
            </ButtonLink>
            <span className="flex items-center gap-4">
              <Link href={`${STUDIO_BASE}/setup/plan`} className="-my-2 inline-flex min-h-8 items-center py-2 text-[14px] text-[var(--s-text-2)] hover:text-white">
                Skip for now
              </Link>
              <Button variant="gold" iconAfter={<ArrowRight size={16} aria-hidden />} onClick={send}>
                {filled.length ? "Send invites and continue" : "Continue"}
              </Button>
            </span>
          </div>
        </section>

        <aside className="s-card" style={{ padding: 20 }} aria-labelledby="sc-who">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Shield size={14} aria-hidden />
            </span>
            <h2 id="sc-who" className="text-[15px] font-medium">
              Who sees what
            </h2>
            <span className="ml-auto">
              <InfoTip>Each coach can change this any time in the InBetween app. The studio can ask once.</InfoTip>
            </span>
          </span>
          <p className="mt-4 text-[14px] text-[var(--s-text-2)]">Each coach decides. You never hear lesson audio.</p>
          <p className="mt-4 border-t border-white/10 pt-4 text-[13px] text-[var(--s-text-2)]">The studio always sees</p>
          <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0 text-[14px]">
            {["Lessons recorded per coach", "Number of students and practice sessions", "Studio readiness, as an average"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Eye size={14} aria-hidden className="text-[var(--s-text-2)]" /> {t}
              </li>
            ))}
          </ul>
          <p className="mt-4 border-t border-white/10 pt-4 text-[13px] text-[var(--s-text-2)]">Stays with the coach</p>
          <ul className="m-0 mt-2 flex list-none flex-col gap-2 p-0 text-[14px]">
            {["Lesson audio, deleted within 24 hours", "Transcripts and lesson notes", "Student details, unless the coach shares"].map((t) => (
              <li key={t} className="flex items-center gap-2.5">
                <Lock size={14} aria-hidden className="text-[var(--s-text-2)]" /> {t}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- 3 · Plan

export function SetupPlan({ studio, lessonsNeeded }: { studio: Studio; lessonsNeeded: number }) {
  const { state, set } = useSetup();
  const students = SETUP_OPTIONS.students_estimate[state.studentsRange];
  const premiumTotal = students * PRICES.student_premium_monthly;
  const end = new Date(studio.as_of);
  end.setUTCDate(end.getUTCDate() + PRICES.studio_pro_trial_days);

  const finish = (to: string) => {
    if (state.premium) studioActions.offerPremium([]);
    window.sessionStorage.removeItem("studio.setup");
    window.location.assign(to);
  };

  return (
    <>
      <Stepper current={3} />
      <PageHeader title="Choose how to start" sub="Nothing to pay today. Upgrade whenever you like." />
      <div className="grid grid-cols-2 gap-4">
        <section className="s-card flex flex-col" style={{ padding: 24 }} aria-labelledby="sp-free">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <LayoutGrid size={14} aria-hidden />
            </span>
            <h2 id="sp-free" className="s-card-title" style={{ fontSize: 15 }}>
              Studio Free
            </h2>
            <span className="ml-auto text-[13px] text-[var(--s-text-2)]">No card needed</span>
          </span>
          <p className="mt-5 flex items-baseline gap-3">
            <span className="s-num text-[44px]">{formatMoney(PRICES.studio_free_monthly)}</span>
            <span className="text-[14px] text-[var(--s-text-2)]">per month · no time limit</span>
          </p>
          <ul className="s-rows m-0 mt-4 list-none p-0">
            {["Coaches overview", "Student readiness", "Basic stats", "Practice heatmap"].map((f) => (
              <li key={f} className="flex items-center gap-3 py-2.5 text-[14.5px] font-medium">
                <Check size={15} aria-hidden className="text-[var(--s-green)]" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-6">
            <Button variant="gold" className="w-full" iconAfter={<ArrowRight size={16} aria-hidden />} onClick={() => finish(`${STUDIO_BASE}?demo=new`)}>
              Start with Free
            </Button>
            <p className="mt-3 text-center text-[13px] text-[var(--s-text-2)]">Your overview fills in after {lessonsNeeded} recorded lessons</p>
          </div>
        </section>

        <section className="s-card flex flex-col" style={{ padding: 24 }} aria-labelledby="sp-pro">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Sparkles size={14} aria-hidden />
            </span>
            <h2 id="sp-pro" className="s-card-title" style={{ fontSize: 15 }}>
              Studio Pro
            </h2>
            <span className="ml-auto rounded-md bg-[var(--s-gold-soft)] px-2 py-0.5 text-[12.5px] font-semibold text-[var(--s-gold)]">
              {PRICES.studio_pro_trial_days} days free
            </span>
          </span>
          <p className="mt-5 flex items-baseline gap-3">
            <span className="s-num text-[44px]">{formatMoney(PRICES.studio_pro_monthly)}</span>
            <span className="text-[14px] text-[var(--s-text-2)]">per month · for the whole studio</span>
          </p>
          <p className="mt-3 text-[14px] text-[var(--s-text-2)]">Everything in Free, plus:</p>
          <div className="mt-3 border-t border-white/10 pt-3">
            <p className="flex items-center gap-3 text-[14.5px]">
              <Check size={15} aria-hidden className="text-[var(--s-green)]" />
              <span>
                <span className="font-medium">Insights</span> <span className="text-[var(--s-text-2)]">· next classes and a monthly brief</span>
              </span>
            </p>
            <div className="mt-2 flex flex-wrap gap-2 pl-7">
              {["Next class themes", "Class notices to students", "People to act on", "Returning corrections", "Monthly brief"].map((c) => (
                <span key={c} className="rounded-full bg-black/40 px-3 py-1 text-[13px]">
                  {c}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-3 flex items-center gap-3 border-t border-white/10 pt-3 text-[14.5px] font-medium">
            <Check size={15} aria-hidden className="text-[var(--s-green)]" /> Ask InBetween
            <InfoTip>Questions about your studio in plain English, answered from studio totals.</InfoTip>
          </p>
          <div className="mt-auto pt-6">
            <Button variant="white" className="w-full" onClick={() => finish(`${STUDIO_BASE}/plans/checkout?demo=new`)}>
              Start {PRICES.studio_pro_trial_days}-day Pro trial
            </Button>
            <p className="mt-3 text-center text-[13px] text-[var(--s-text-2)]">
              {formatMoney(0)} today, then {formatMoney(PRICES.studio_pro_monthly)}/month from {dayMonth(end.toISOString())}
            </p>
          </div>
        </section>
      </div>

      <section className="s-card flex flex-wrap items-center gap-4" style={{ padding: 24 }} aria-label="Premium for students">
        <Switch label="Premium for students" checked={state.premium} onChange={(on) => set({ premium: on })} />
        <span className="flex flex-1 flex-wrap items-center gap-x-3">
          <span className="text-[15px] font-medium">Premium for students</span>
          <span className="text-[13.5px] text-[var(--s-text-2)]">Optional, with Free or Pro</span>
          <InfoTip>{`Every active student gets the Premium app. ${formatMoney(PRICES.student_premium_monthly)} per active student per month, turned off any time.`}</InfoTip>
        </span>
        <span className="rounded-[18px] bg-black/35 px-4 py-2.5 text-[13.5px]">
          <span className="block text-[var(--s-text-2)]">About {students} students</span>
          <span>
            {students} × {formatMoney(PRICES.student_premium_monthly)} = <strong className="font-semibold">{formatMoney(premiumTotal, { decimals: true })}</strong>
            <span className="text-[var(--s-text-2)]">/month</span>
          </span>
        </span>
      </section>

      <div className="flex items-center justify-between">
        <ButtonLink href={`${STUDIO_BASE}/setup/coaches`} variant="outline" icon={<ArrowLeft size={16} aria-hidden />}>
          Back
        </ButtonLink>
        <p className="text-[13.5px] text-[var(--s-text-2)]">
          Change plan or add-ons any time in{" "}
          <Link href={`${STUDIO_BASE}/plans`} className="font-medium text-white underline underline-offset-2">
            Plans &amp; billing
          </Link>
          .
        </p>
      </div>
    </>
  );
}
