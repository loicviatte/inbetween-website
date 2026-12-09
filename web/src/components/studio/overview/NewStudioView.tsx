"use client";

// The Overview of a brand-new studio with no recorded lessons yet (DST-NewStudio).

import Link from "next/link";
import {
  ArrowRight,
  Clock,
  Gauge,
  GraduationCap,
  ListChecks,
  Lock,
  Mic,
  Plus,
  RotateCw,
  ShieldCheck,
  Sparkle,
  CircleCheck,
  Users,
  WandSparkles,
  ArrowUp,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { studioActions } from "@/lib/studio/actions";
import { MIN_GROUP_SIZE, ONBOARDING_MILESTONES, PRICES, STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { dayMonth, firstName, formatMoney, relativeDay } from "@/lib/studio/format";
import type { Onboarding, Studio, StudioCoachInvite } from "@/lib/studio/types";
import { InfoTip, TipButton } from "../controls";
import { Avatar, Button, Orb, PageHeader, SegBar, SharingTag, Signal } from "../ui";

const RECORDING_HOW =
  "The coach clips the mic on before a private lesson. Audio syncs to their phone afterwards and is deleted within 24 hours of transcription.";

function EmptyKpi({ icon: Icon, title, caption }: { icon: LucideIcon; title: string; caption: string }) {
  return (
    <section className="s-card flex min-h-[162px] flex-col" style={{ padding: 20 }} aria-label={`${title}: no data yet`}>
      <span className="flex items-center gap-3">
        <span className="s-icon-badge">
          <Icon size={14} aria-hidden />
        </span>
        <span className="text-[15px] font-medium">{title}</span>
      </span>
      <span className="mt-auto text-[22px] text-[var(--s-text-2)]" aria-hidden>
        —
      </span>
      <span className="mt-auto text-[13px] text-[var(--s-text-3)]">{caption}</span>
    </section>
  );
}

function CardHead({
  icon: Icon,
  title,
  meta,
  info,
  right,
  id,
}: {
  icon: LucideIcon;
  title: string;
  meta?: ReactNode;
  info?: ReactNode;
  right?: ReactNode;
  id: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="s-icon-badge">
        <Icon size={14} aria-hidden />
      </span>
      <h2 id={id} className="s-card-title min-w-0 truncate" style={{ fontSize: 15 }}>
        {title}
      </h2>
      {meta ? <span className="text-[13px] text-[var(--s-text-3)]">{meta}</span> : null}
      {info ? <InfoTip>{info}</InfoTip> : null}
      <span className="ml-auto flex shrink-0 items-center gap-2">{right}</span>
    </div>
  );
}

type StepState = "done" | "active" | "todo";

function Step({
  n,
  state,
  title,
  info,
  metric,
  action,
}: {
  n: number;
  state: StepState;
  title: string;
  info?: string;
  metric: string;
  action: ReactNode;
}) {
  return (
    <li className="flex gap-4 py-4">
      <span className="s-step-num" data-state={state} aria-hidden>
        {state === "done" ? <CircleCheck size={16} /> : n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="text-[14.5px] font-medium">{title}</span>
          {info ? <InfoTip>{info}</InfoTip> : null}
          {state === "active" ? <Signal tone="accent">In progress</Signal> : null}
          {state === "todo" ? <Signal tone="idle">Not started</Signal> : null}
          {state === "done" ? <Signal tone="ok">Done</Signal> : null}
          <span className="ml-auto text-[13px] text-[var(--s-text-3)]">{metric}</span>
        </div>
        <div>{action}</div>
      </div>
    </li>
  );
}

function CoachRow({ coach, asOf }: { coach: StudioCoachInvite; asOf: string }) {
  const joined = coach.status === "joined";
  const sub = joined
    ? `${coach.styles.map((s) => STYLE_LABEL[s]).join(" & ") || "Coach"} · joined ${
        coach.joined_at === asOf ? "today" : relativeDay(coach.joined_at, asOf).toLowerCase()
      }`
    : `Invite sent ${dayMonth(coach.invited_at)}`;
  return (
    <li className="flex items-center gap-3 py-3">
      <Avatar name={coach.full_name} size={36} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="s-truncate text-[14.5px] font-medium">{coach.full_name}</span>
        <span className="s-truncate text-[13px] text-[var(--s-text-3)]">{sub}</span>
      </span>
      {joined ? (
        <span className="flex items-center gap-3 text-[13px] text-[var(--s-text-3)]">
          {coach.sharing ? <SharingTag sharing={coach.sharing} /> : null}
          <span>
            {coach.lesson_count} {coach.lesson_count === 1 ? "lesson" : "lessons"}
          </span>
        </span>
      ) : (
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--s-text-3)]">
            <Clock size={14} aria-hidden /> Pending
          </span>
          <Button
            variant="outline"
            size="sm"
            icon={<RotateCw size={14} aria-hidden />}
            aria-label={`Resend invite to ${coach.full_name}`}
            onClick={() => studioActions.resendInvite(coach.id)}
          >
            Resend
          </Button>
        </span>
      )}
    </li>
  );
}

export function NewStudioView({
  studio,
  onboarding,
  suggestions,
}: {
  studio: Studio;
  onboarding: Onboarding;
  suggestions: string[];
}) {
  const ob = onboarding;
  const joined = ob.coaches.filter((c) => c.status === "joined");
  const pending = ob.coaches.filter((c) => c.status === "pending");
  const recorder = joined[0] ?? null;
  const recorderName = recorder ? firstName(recorder.full_name) : "A coach";

  // Set-up steps, from the onboarding state.
  const coachesDone = joined.length >= ob.coaches_planned;
  const steps: { state: StepState; progress: number }[] = [
    { state: coachesDone ? "done" : joined.length > 0 ? "active" : "todo", progress: joined.length / Math.max(1, ob.coaches_planned) },
    { state: ob.lessons_recorded > 0 ? "done" : "todo", progress: ob.lessons_recorded > 0 ? 1 : 0 },
    { state: ob.students_joined > 0 ? "done" : "todo", progress: ob.students_joined > 0 ? 1 : 0 },
    { state: ob.privacy_reviewed ? "done" : "todo", progress: ob.privacy_reviewed ? 1 : 0 },
  ];
  const done = steps.filter((s) => s.state === "done").length;
  const started = steps.filter((s) => s.state === "active").length;
  const nextMilestone = ONBOARDING_MILESTONES.findIndex((m) => m.lessons === null || ob.lessons_recorded < m.lessons);

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-4">
            <Avatar name={studio.name} size={48} studio />
            <span>Welcome to InBetween</span>
          </span>
        }
        sub={
          <span className="ml-16 block">
            <strong className="font-semibold text-white">
              {studio.name}, {studio.city}.
            </strong>{" "}
            Your numbers appear after {ob.lessons_needed} recorded lessons.
          </span>
        }
        actions={
          <>
            <TipButton label="How recording works" icon={<Mic size={17} aria-hidden />}>
              {RECORDING_HOW}
            </TipButton>
            <Button variant="dark" iconAfter={<Plus size={18} aria-hidden />} onClick={() => studioActions.inviteCoach({ email: "" })}>
              Invite a coach
            </Button>
          </>
        }
      />

      {/* Key figures, waiting for first lessons + lessons recorded */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) minmax(0,2fr)" }}>
        <div className="col-span-2 grid grid-cols-2 gap-4" role="group" aria-label="Key figures, waiting for first lessons">
          <EmptyKpi icon={Gauge} title="Studio readiness" caption="Average of all students" />
          <EmptyKpi icon={GraduationCap} title="Students" caption="Once they join their coach" />
          <EmptyKpi icon={Sparkle} title="Practice sessions" caption="Logged in the student app" />
          <EmptyKpi icon={CircleCheck} title="Corrections fixed" caption="Of the corrections given" />
        </div>

        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="ns-lessons">
          <CardHead
            id="ns-lessons"
            icon={Mic}
            title="Lessons recorded"
            info="Coaches wear the clip and teach as usual. After each lesson the AI turns their corrections into focus points. Three lessons is enough to show readiness without guessing."
            right={
              <a href="#setup" className="s-link">
                Finish setup
              </a>
            }
          />
          <p className="mt-4 flex items-baseline gap-2" aria-label={`${ob.lessons_recorded} of ${ob.lessons_needed} lessons recorded`}>
            <span className="s-num text-[26px]">{ob.lessons_recorded}</span>
            <span className="text-[15px] text-[var(--s-text-3)]">of {ob.lessons_needed}</span>
          </p>
          <div className="mt-3">
            <SegBar
              label={`${ob.lessons_recorded} of ${ob.lessons_needed} lessons`}
              parts={Array.from({ length: ob.lessons_needed }, (_, i) => (i < ob.lessons_recorded ? 1 : 0))}
            />
          </div>
          <ol className="m-0 mt-4 flex list-none flex-col gap-3 border-t border-white/10 p-0 pt-4">
            {ONBOARDING_MILESTONES.map((m, i) => (
              <li key={m.id} className="flex items-center gap-4 text-[14px]">
                <span
                  aria-hidden
                  className="block h-2.5 w-2.5 flex-none rounded-full"
                  style={
                    i === nextMilestone
                      ? { background: "var(--s-gold)", boxShadow: "0 0 0 4px rgba(240,194,74,0.2)" }
                      : { boxShadow: "inset 0 0 0 1.5px rgba(255,255,255,0.3)" }
                  }
                />
                <span className="w-[72px] flex-none text-[13.5px] font-medium text-[var(--s-gold)]">{m.label}</span>
                <span className="font-medium">{m.unlocks}</span>
              </li>
            ))}
          </ol>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-[13px]">
            <span className="flex items-center gap-2">
              <Mic size={14} aria-hidden className="text-[var(--s-text-3)]" />
              <span className="text-[var(--s-text-3)]">Next:</span>
              <span className="font-medium">{recorderName} records the first lesson</span>
            </span>
            <TipButton label="How recording works" className="s-link" icon={<>How recording works <ArrowRight size={14} aria-hidden /></>}>
              {RECORDING_HOW}
            </TipButton>
          </div>
        </section>
      </div>

      {/* Set up + Ask */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
        <section id="setup" className="s-card scroll-mt-4" style={{ padding: 20 }} aria-labelledby="ns-setup">
          <CardHead
            id="ns-setup"
            icon={ListChecks}
            title="Set up your studio"
            meta={`${done} of ${steps.length} done · ${started} started`}
          />
          <div className="mt-4">
            <SegBar label={`${done} of ${steps.length} set-up steps done`} parts={steps.map((s) => s.progress)} />
          </div>
          <ol className="s-rows m-0 mt-2 list-none p-0">
            <Step
              n={1}
              state={steps[0].state}
              title="Invite coaches"
              metric={`${joined.length} of ${ob.coaches_planned} joined`}
              action={
                <button type="button" className="s-link" onClick={() => studioActions.inviteCoach({ email: "" })}>
                  <ArrowRight size={14} aria-hidden /> Invite another coach
                </button>
              }
            />
            <Step
              n={2}
              state={steps[1].state}
              title="Coaches record a first lesson"
              info={RECORDING_HOW}
              metric={`${ob.lessons_recorded} lessons`}
              action={
                recorder ? (
                  <button type="button" className="s-link" onClick={() => studioActions.sendRecordingGuide(recorder.id)}>
                    <ArrowRight size={14} aria-hidden /> Send {recorderName} the recording guide
                  </button>
                ) : null
              }
            />
            <Step
              n={3}
              state={steps[2].state}
              title="Students join their coach"
              info={`Each coach invites their own students from the coach app. You can offer Premium to all of them as a sign-up perk: ${formatMoney(PRICES.student_premium_monthly)} per active student per month.`}
              metric={`${ob.students_joined} students`}
              action={
                <Link href={`${STUDIO_BASE}/plans`} className="s-link">
                  <ArrowRight size={14} aria-hidden /> See the Premium perk
                </Link>
              }
            />
            <Step
              n={4}
              state={steps[3].state}
              title="Choose who sees what"
              metric={ob.privacy_reviewed ? "Reviewed" : "Defaults"}
              action={
                <Link href={`${STUDIO_BASE}/settings#privacy`} className="s-link">
                  <ArrowRight size={14} aria-hidden /> Review privacy defaults
                </Link>
              }
            />
          </ol>
        </section>

        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="ns-ask">
          <CardHead id="ns-ask" icon={WandSparkles} title="Ask InBetween" right={<span className="text-[12.5px] text-[var(--s-text-3)]">Waiting for lessons</span>} />
          <div className="flex flex-1 flex-col items-center justify-center gap-1 py-6 text-center">
            <Orb size={72} />
            <p className="mt-4 text-[15px] font-medium">I&rsquo;ll have answers after your first lessons</p>
            <p className="text-[13px] text-[var(--s-text-3)]">Studio totals only</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2" aria-label="Suggested questions, available after the first lessons">
              {suggestions.map((s) => (
                <span key={s} className="s-suggest" aria-disabled="true" style={{ height: 32 }}>
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div className="s-ask-field" style={{ height: 52, borderRadius: 18 }} aria-label={`Ask InBetween (available after ${ob.lessons_needed} recorded lessons)`}>
            <Lock size={15} aria-hidden className="flex-none text-[var(--s-text-3)]" />
            <input disabled placeholder={`Available after ${ob.lessons_needed} lessons`} aria-label="Ask InBetween, not available yet" />
            <button type="button" disabled className="s-btn s-btn--dark s-btn--sm" style={{ minHeight: 34 }}>
              Send <ArrowUp size={14} aria-hidden />
            </button>
          </div>
        </section>
      </div>

      {/* Coaches + data promise */}
      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(0,1fr)" }}>
        <section className="s-card" style={{ padding: 20 }} aria-labelledby="ns-coaches">
          <CardHead
            id="ns-coaches"
            icon={Users}
            title="Coaches"
            meta={`${joined.length} joined · ${pending.length} invited`}
            info={`Coaches who join through your studio get ${PRICES.coach_trial_days_via_studio} days free instead of ${PRICES.coach_trial_days_default}. Pending coaches appear in studio totals once they accept.`}
            right={
              <Button variant="outline" size="sm" icon={<Plus size={15} aria-hidden />} onClick={() => studioActions.inviteCoach({ email: "" })}>
                Invite a coach
              </Button>
            }
          />
          <ul className="s-rows m-0 mt-2 list-none p-0">
            {ob.coaches.map((c) => (
              <CoachRow key={c.id} coach={c} asOf={studio.as_of} />
            ))}
          </ul>
        </section>

        <section className="s-card" style={{ padding: 20 }} aria-labelledby="ns-own">
          <CardHead
            id="ns-own"
            icon={ShieldCheck}
            title="Coaches own their data"
            right={
              <InfoTip>
                {`You always see studio totals. What sits behind them stays with the coach unless they choose to share. Groups under ${MIN_GROUP_SIZE} from a private coach merge into Other.`}
              </InfoTip>
            }
          />
          <ul className="s-rows m-0 mt-3 list-none p-0">
            {[
              { icon: Users, title: "Sharing coaches", sub: "Initials, readiness and corrections", tag: null },
              { icon: Lock, title: "Private coaches", sub: "Counts only, no names", tag: <SharingTag sharing="private" /> },
              { icon: Mic, title: "Never stored", sub: "Raw audio deleted within 24 hours", tag: null },
            ].map((r) => (
              <li key={r.title} className="flex items-center gap-3 py-3">
                <span className="s-icon-badge s-icon-badge--lg">
                  <r.icon size={15} aria-hidden />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="flex items-center gap-3 text-[14.5px] font-medium">
                    {r.title}
                    {r.tag}
                  </span>
                  <span className="text-[13px] text-[var(--s-text-3)]">{r.sub}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
