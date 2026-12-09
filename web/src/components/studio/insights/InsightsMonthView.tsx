// Insights, "This month" tab (DST-InsightsMonth, DST-InsightsNoSpend when the
// average spend per student is not set).

import Link from "next/link";
import { CalendarDays, Gauge, Lightbulb, Lock, Plus, Trophy, Undo2, type LucideIcon } from "lucide-react";
import { MIN_GROUP_SIZE, STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { daysUntil, dayMonth, firstName, formatMoney, pronounForms } from "@/lib/studio/format";
import type { InsightsMonth, IsoDate } from "@/lib/studio/types";
import { InfoTip } from "../controls";
import { ButtonLink, CornerArrow, KpiCard, MoreLink } from "../ui";

function CardHead({ icon: Icon, title, info, href, tag, id }: { icon: LucideIcon; title: string; info?: string; href?: string; tag?: string; id: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="s-icon-badge">
        <Icon size={14} aria-hidden />
      </span>
      <h2 id={id} className="s-card-title" style={{ fontSize: 15 }}>
        {title}
      </h2>
      {tag ? <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[12px] text-[var(--s-text-2)]">{tag}</span> : null}
      {info ? <InfoTip>{info}</InfoTip> : null}
      {href ? (
        <Link href={href} aria-label={`Open ${title}`} className="ml-auto rounded-full">
          <CornerArrow />
        </Link>
      ) : null}
    </div>
  );
}

export function InsightsMonthView({ data, asOf, monthLabel }: { data: InsightsMonth; asOf: IsoDate; monthLabel: string }) {
  const d = data;
  const idea = d.class_idea;
  const price = idea?.price_per_class_gbp ?? null;
  const low = idea && price !== null ? price * idea.classes_per_month * idea.min_students : null;
  const high = idea && price !== null ? price * idea.classes_per_month * idea.max_students : null;
  const busiest = [...d.capacity].filter((c) => !c.private).sort((a, b) => b.pct - a.pct)[0];
  const bp = busiest ? pronounForms(busiest.pronouns) : null;
  const spendUnset = d.kept_monthly_gbp === null;

  return (
    <>
      <p className="-mt-2 flex items-center justify-end gap-2 text-[13px] text-[var(--s-text-3)]">
        <CalendarDays size={14} aria-hidden /> Next monthly brief: {dayMonth(d.next_brief_on)}
      </p>

      <section className="grid grid-cols-3 gap-4" aria-label="This month at a glance">
        <KpiCard
          icon={Undo2}
          label="Kept last month"
          value={spendUnset ? null : formatMoney(d.kept_monthly_gbp!)}
          unit="/month"
          foot={
            <span className="inline-flex items-center gap-1.5">
              {spendUnset ? "Add your average spend" : "spend kept with your studio"}
              <InfoTip>Students who came back after an action, and the monthly spend that stays with your studio.</InfoTip>
            </span>
          }
          href="#actions-did"
          hrefLabel="Go to what last month's actions did"
        />
        <KpiCard
          icon={Lightbulb}
          label={
            <span className="inline-flex items-center gap-2">
              Class idea <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[12px] font-normal text-[var(--s-text-2)]">Model</span>
            </span>
          }
          value={low !== null && high !== null ? `${formatMoney(low)}–${formatMoney(high)}` : null}
          foot={
            <span className="inline-flex items-center gap-1.5">
              {!idea ? "No shared theme yet" : low === null ? "Add your group class price" : "a month, modelled"}
              <InfoTip>This theme came up three weeks in a row. The range is a model based on your price and the students who already work on it, not a forecast.</InfoTip>
            </span>
          }
          href="#class-idea"
          hrefLabel="Open the class idea"
        />
        <KpiCard
          icon={Gauge}
          label="Busiest coach"
          value={busiest ? `${busiest.pct > 0 ? "+" : ""}${busiest.pct}` : null}
          unit="%"
          foot={
            busiest && bp ? (
              <span className="inline-flex items-center gap-1.5">
                {firstName(busiest.full_name)}, vs {bp.possessive} own 3-month average
                <InfoTip>Each coach compared with their own average over the last three months, never with other coaches.</InfoTip>
              </span>
            ) : null
          }
          href="#capacity"
          hrefLabel="Open coach capacity"
        />
      </section>

      <div className="grid grid-cols-2 gap-4">
        <section className="s-card flex flex-col" id="actions-did" style={{ padding: 20 }} aria-labelledby="im-did">
          <CardHead id="im-did" icon={Undo2} title="What last month's actions did" info="Students who came back after an action, and the monthly spend that stays with your studio." />
          <p className="mt-5 flex items-baseline gap-2">
            <span className="s-num text-[30px]">{d.came_back}</span>
            <span className="text-[14px] font-medium text-[var(--s-text-2)]">of {d.acted} students came back</span>
          </p>
          <span className="mt-3 flex gap-1.5" role="img" aria-label={`${d.came_back} of ${d.acted} students came back`}>
            {Array.from({ length: Math.min(d.acted, 24) }, (_, i) => (
              <span key={i} className="block h-1.5 w-7 rounded-full" style={{ background: i < d.came_back ? "var(--s-gold)" : "rgba(255,255,255,0.12)" }} />
            ))}
          </span>
          <div className="mt-auto pt-5">
            {spendUnset ? (
              <ButtonLink href={`${STUDIO_BASE}/settings#spend`} variant="outline" size="sm" icon={<Plus size={15} aria-hidden />}>
                Add your average spend per student
              </ButtonLink>
            ) : (
              <p className="text-[13px] text-[var(--s-text-3)]">
                Based on {formatMoney(d.avg_spend_gbp!)} avg spend per student ·{" "}
                <Link href={`${STUDIO_BASE}/settings#spend`} className="text-[var(--s-text-2)] underline-offset-2 hover:underline">
                  Edit
                </Link>
              </p>
            )}
          </div>
        </section>

        <section className="s-card flex flex-col" id="class-idea" style={{ padding: 20 }} aria-labelledby="im-idea">
          <CardHead id="im-idea" icon={Lightbulb} title="Open a regular class" info="The correction most students are working on right now. The range is a model based on your price and the students who already work on it, not a forecast." />
          {idea ? (
            <>
              <p className="mt-4 text-[19px] font-medium">
                {idea.dance} · {idea.topic}
              </p>
              <p className="text-[13px] text-[var(--s-text-3)]">
                {STYLE_LABEL[idea.style]} · {idea.weeks_running} {idea.weeks_running === 1 ? "week" : "weeks"} running
              </p>
              <p className="text-[13px] text-[var(--s-text-3)]">
                {idea.students_in_level} in {idea.level} · {idea.students_across} across dances
              </p>
              <div className="mt-auto flex flex-wrap gap-2 pt-4">
                {[
                  price !== null ? `${formatMoney(price)} per class` : null,
                  `${idea.classes_per_month} classes a month`,
                  `${idea.min_students}–${idea.max_students} of ${idea.students_across} students`,
                ]
                  .filter((t): t is string => t !== null)
                  .map((t) => (
                    <span key={t} className="rounded-full bg-black/35 px-3 py-1.5 text-[13px]">
                      {t}
                    </span>
                  ))}
                {price === null ? (
                  <ButtonLink href={`${STUDIO_BASE}/settings#spend`} variant="outline" size="sm" icon={<Plus size={15} aria-hidden />}>
                    Add your group class price
                  </ButtonLink>
                ) : null}
              </div>
            </>
          ) : (
            <p className="mt-4 text-[14px] text-[var(--s-text-2)]">
              No correction is shared by {MIN_GROUP_SIZE} or more students yet. The idea appears as soon as one is.
            </p>
          )}
        </section>

        <section className="s-card" id="capacity" style={{ padding: 20 }} aria-labelledby="im-cap">
          <CardHead id="im-cap" icon={Gauge} title="Coach capacity" info={`${monthLabel} lessons compared with each coach's own 3-month average`} href={`${STUDIO_BASE}/coaches`} />
          {d.capacity.length === 0 ? (
            <p className="mt-5 text-[14px] text-[var(--s-text-2)]">Appears once your coaches have three months of lessons.</p>
          ) : null}
          <ul className="m-0 mt-5 flex list-none flex-col gap-4 p-0">
            {d.capacity.map((c) => {
              const over = c.pct >= 20;
              const fill = Math.max(4, Math.min(100, 70 * (1 + c.pct / 100)));
              return (
                <li key={c.coach_id} className="grid items-center gap-4" style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) 48px" }}>
                  <span className="flex min-w-0 items-center gap-2 text-[14px]">
                    <span className="s-truncate">{c.full_name}</span>
                    {c.private ? <Lock size={12} aria-label="private coach" className="flex-none text-[var(--s-text-3)]" /> : null}
                  </span>
                  <span className="relative block h-1.5 rounded-full bg-white/[0.08]" aria-hidden>
                    <span
                      className="absolute inset-y-0 left-0 rounded-full"
                      style={{ width: `${fill}%`, background: c.private ? "rgba(255,255,255,0.22)" : over ? "var(--s-orange)" : "var(--s-gold)" }}
                    />
                    <span className="absolute -top-1 block h-3.5 w-px bg-white/60" style={{ left: "70%" }} />
                  </span>
                  <span className="text-right text-[13.5px] font-medium tabular-nums" style={{ color: over && !c.private ? "var(--s-orange)" : undefined }}>
                    {c.pct > 0 ? "+" : c.pct < 0 ? "−" : ""}
                    {Math.abs(c.pct)}%
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="im-boot">
          <CardHead
            id="im-boot"
            icon={Trophy}
            title="Competition bootcamp"
            info="Couples entered in an upcoming event, and the corrections they share. A ready-made subject for a paid workshop."
            href={`${STUDIO_BASE}/competitions`}
          />
          {d.bootcamp ? (
            <>
              <p className="mt-4 flex items-baseline gap-2">
                <span className="s-num text-[30px]">{d.bootcamp.couples}</span>
                <span className="text-[14px] text-[var(--s-text-2)]">{d.bootcamp.couples === 1 ? "couple" : "couples"}</span>
              </p>
              <p className="text-[13px] text-[var(--s-text-3)]">
                {d.bootcamp.event.name} · {daysUntil(d.bootcamp.event.date, asOf)} days
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {d.bootcamp.shared.map((s) => (
                  <span key={s.topic} className="rounded-full bg-black/35 px-3 py-1.5 text-[13px]">
                    {s.topic} <span className="ml-1 text-[var(--s-text-3)]">{s.couples}</span>
                  </span>
                ))}
              </div>
              <div className="mt-auto pt-4">
                <MoreLink href={`${STUDIO_BASE}/competitions`}>Plan a workshop</MoreLink>
              </div>
            </>
          ) : (
            <>
              <p className="mt-4 text-[14px] text-[var(--s-text-2)]">Add your next competition and enter your couples to see the corrections they share.</p>
              <div className="mt-auto pt-4">
                <MoreLink href={`${STUDIO_BASE}/competitions/events#add-event`}>Add an event</MoreLink>
              </div>
            </>
          )}
        </section>
      </div>

      <p className="flex items-start gap-2 px-1 text-[12.5px] text-[var(--s-text-3)]">
        <Lock size={13} aria-hidden className="mt-0.5 flex-none" />
        Built from lesson totals. Groups under {MIN_GROUP_SIZE} students are merged so no one can be recognised. Private coaches show as numbers only.
        Studios never see recordings or transcripts.
      </p>
    </>
  );
}

