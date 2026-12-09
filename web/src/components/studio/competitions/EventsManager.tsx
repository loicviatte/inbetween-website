"use client";

// Events and entries, entered by the studio. Couples are picked from the named
// students of coaches who share details; a private coach's couples stay out of here.

import { CalendarPlus, Lock, Trash2, UserPlus } from "lucide-react";
import { useState } from "react";
import { studioActions } from "@/lib/studio/actions";
import { dayMonthLong, daysUntil } from "@/lib/studio/format";
import type { CompetitionEventRow, IsoDate, ManagedEntry } from "@/lib/studio/types";
import { Select, TextField } from "../controls";
import { Button, EmptyState } from "../ui";

type Student = { id: string; full_name: string; coach_name: string };

export function EventsManager({
  events,
  entries,
  students,
  privateCoaches,
  asOf,
}: {
  events: CompetitionEventRow[];
  entries: Record<string, ManagedEntry[]>;
  students: Student[];
  privateCoaches: number;
  asOf: IsoDate;
}) {
  const upcoming = events.filter((e) => !e.past).reverse();
  const past = events.filter((e) => e.past);

  return (
    <div className="grid items-start gap-4" style={{ gridTemplateColumns: "minmax(0,1fr) 340px" }}>
      <div className="flex min-w-0 flex-col gap-4">
        {events.length === 0 ? (
          <EmptyState
            icon={<CalendarPlus size={18} aria-hidden />}
            title="No events yet"
            body="Add the next competition your couples are entering. You will then pick the couples from your students."
          />
        ) : null}
        {upcoming.length > 0 ? <h2 className="s-card-title px-1">Upcoming</h2> : null}
        {upcoming.map((e) => (
          <EventCard key={e.id} event={e} entries={entries[e.id] ?? []} students={students} asOf={asOf} />
        ))}
        {past.length > 0 ? <h2 className="s-card-title mt-2 px-1">Past events</h2> : null}
        {past.map((e) => (
          <EventCard key={e.id} event={e} entries={entries[e.id] ?? []} students={students} asOf={asOf} />
        ))}
      </div>

      <div className="flex flex-col gap-4">
        <AddEventCard />
        {privateCoaches > 0 ? (
          <p className="flex items-start gap-2 px-1 text-[12.5px] text-[var(--s-text-3)]">
            <Lock size={13} aria-hidden className="mt-0.5 flex-none" />
            {privateCoaches === 1 ? "One coach keeps" : `${privateCoaches} coaches keep`} lesson details private, so their students
            are not listed here. Couples entered earlier through a coach who has since gone private are counted, never named.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function AddEventCard() {
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section className="s-card" id="add-event" style={{ padding: 20 }} aria-labelledby="ev-add">
      <h2 id="ev-add" className="s-card-title" style={{ fontSize: 15 }}>
        Add an event
      </h2>
      <form
        className="mt-4 flex flex-col gap-3"
        onSubmit={async (ev) => {
          ev.preventDefault();
          setBusy(true);
          const r = await studioActions.addCompetition({ name, date });
          setBusy(false);
          if (r === "ok") {
            setName("");
            setDate("");
          }
        }}
      >
        <TextField label="Name" placeholder="UK Open" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} maxLength={120} />
        <TextField label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        <Button type="submit" variant="white" size="sm" disabled={busy || name.trim().length < 2 || !date}>
          Add the event
        </Button>
      </form>
    </section>
  );
}

const NONE = "__none__";

function EventCard({ event, entries, students, asOf }: { event: CompetitionEventRow; entries: ManagedEntry[]; students: Student[]; asOf: IsoDate }) {
  const [a, setA] = useState<string>(NONE);
  const [b, setB] = useState<string>(NONE);
  const [category, setCategory] = useState("");
  const [busy, setBusy] = useState(false);
  const days = daysUntil(event.date, asOf);
  const hidden = event.couples_entered - entries.length;
  const options = [{ value: NONE, label: "Choose a dancer" }, ...students.map((s) => ({ value: s.id, label: `${s.full_name} · ${s.coach_name}` }))];

  return (
    <section className="s-card" style={{ padding: 20 }} aria-labelledby={`ev-${event.id}`}>
      <div className="flex flex-wrap items-center gap-3">
        <h3 id={`ev-${event.id}`} className="s-card-title" style={{ fontSize: 16 }}>
          {event.name}
        </h3>
        <span className="text-[13px] text-[var(--s-text-3)]">
          {dayMonthLong(event.date)} · {event.past ? "done" : days === 0 ? "today" : `in ${days} ${days === 1 ? "day" : "days"}`}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          icon={<Trash2 size={14} aria-hidden />}
          onClick={() => {
            if (window.confirm(`Remove ${event.name} and its ${event.couples_entered} entries?`)) studioActions.deleteCompetition(event.id);
          }}
        >
          Remove
        </Button>
      </div>

      <ul className="m-0 mt-4 flex list-none flex-col p-0">
        {entries.map((e) => (
          <li key={e.id} className="flex flex-wrap items-center gap-3 border-t border-white/[0.07] py-2.5 text-[14px]">
            <span className="min-w-0 flex-1 s-truncate">
              {e.couple}
              {e.category ? <span className="ml-2 text-[var(--s-text-3)]">{e.category}</span> : null}
            </span>
            {event.past ? <FinalToggle entry={e} /> : null}
            <Button variant="ghost" size="sm" aria-label={`Remove ${e.couple}`} icon={<Trash2 size={14} aria-hidden />} onClick={() => studioActions.removeEntry(e.id)} />
          </li>
        ))}
        {hidden > 0 ? (
          <li className="flex items-center gap-2 border-t border-white/[0.07] py-2.5 text-[13px] text-[var(--s-text-3)]">
            <Lock size={12} aria-hidden /> {hidden} more {hidden === 1 ? "couple" : "couples"} with a private coach
          </li>
        ) : null}
        {entries.length === 0 && hidden === 0 ? (
          <li className="border-t border-white/[0.07] py-2.5 text-[13px] text-[var(--s-text-3)]">No couples entered yet.</li>
        ) : null}
      </ul>

      {students.length > 0 ? (
        <form
          className="mt-3 grid items-end gap-2"
          style={{ gridTemplateColumns: "minmax(0,1fr) minmax(0,1fr) 150px auto" }}
          onSubmit={async (ev) => {
            ev.preventDefault();
            if (a === NONE) return;
            setBusy(true);
            await studioActions.enterCouple({ eventId: event.id, studentA: a, studentB: b === NONE || b === a ? null : b, category });
            setBusy(false);
          }}
        >
          <Select label="Dancer" options={options} value={a} onChange={setA} />
          <Select label="Partner (optional)" options={[{ value: NONE, label: "Solo, or partner not here" }, ...options.slice(1)]} value={b} onChange={setB} />
          <TextField label="Category" placeholder="Amateur Latin" value={category} onChange={(e) => setCategory(e.target.value)} maxLength={60} />
          <Button type="submit" variant="dark" size="sm" icon={<UserPlus size={14} aria-hidden />} disabled={busy || a === NONE}>
            Enter
          </Button>
        </form>
      ) : (
        <p className="mt-3 text-[13px] text-[var(--s-text-3)]">
          No students to enter yet: couples appear here once their coach shares lesson details with the studio.
        </p>
      )}
    </section>
  );
}

function FinalToggle({ entry }: { entry: ManagedEntry }) {
  const [value, setValue] = useState<boolean | null>(entry.reached_final);
  const set = async (v: boolean | null) => {
    const prev = value;
    setValue(v);
    if ((await studioActions.setEntryResult(entry.id, v)) === "error") setValue(prev);
  };
  return (
    <span className="s-seg" role="group" aria-label={`Did ${entry.couple} reach a final?`}>
      <button type="button" className="s-seg-btn" data-on={value === true || undefined} aria-pressed={value === true} onClick={() => set(value === true ? null : true)}>
        Final
      </button>
      <button type="button" className="s-seg-btn" data-on={value === false || undefined} aria-pressed={value === false} onClick={() => set(value === false ? null : false)}>
        No final
      </button>
    </span>
  );
}
