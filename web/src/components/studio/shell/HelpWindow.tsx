"use client";

// Help & support (DST-Help): searchable FAQ by topic on the left, a message to
// customer service on the right. Opens over any page from the sidebar, the top bar
// or the account menu. Sending is a demo action.

import { ArrowRight, CalendarDays, CircleHelp, FileText, Mail, Minus, Paperclip, Plus, Search } from "lucide-react";
import { useState } from "react";
import { showToast, studioActions } from "@/lib/studio/actions";
import { PRICES, READINESS, SUPPORT } from "@/lib/studio/constants";
import { formatMoney, studioShortName } from "@/lib/studio/format";
import { Select } from "../controls";
import { Modal } from "../Modal";
import { Avatar, Button } from "../ui";

type Topic = "getting_started" | "privacy" | "billing" | "ask";

const TOPICS: { value: "all" | Topic; label: string }[] = [
  { value: "all", label: "All" },
  { value: "getting_started", label: "Getting started" },
  { value: "privacy", label: "Coaches & privacy" },
  { value: "billing", label: "Plans & billing" },
  { value: "ask", label: "Ask InBetween" },
];

function faq(studioShort: string): { id: string; q: string; a: string; topics: Topic[] }[] {
  void studioShort;
  return [
    {
      id: "join",
      q: "How do coaches join my studio?",
      a: `Invite them from Coaches with their email. They accept in the InBetween app, choose what they share with the studio, and get a ${PRICES.coach_trial_days_via_studio}-day trial instead of ${PRICES.coach_trial_days_default}.`,
      topics: ["getting_started", "privacy"],
    },
    {
      id: "see",
      q: "What can the studio see about a coach's lessons?",
      a: "Totals and readiness, never recordings or transcripts. A coach who shares details shows student names and readiness; a private coach shows counts only. Coaches can change this any time.",
      topics: ["privacy", "ask"],
    },
    {
      id: "readiness",
      q: "How is readiness calculated?",
      a: `From the focus points each coach sets and how students practise them in the app: corrections fixed, practice regularity and lessons attended. Ready is ${READINESS.ready_min}% and above, On track ${READINESS.on_track_min} to ${READINESS.ready_min - 1}%, Behind under ${READINESS.on_track_min}%.`,
      topics: ["getting_started"],
    },
    {
      id: "pro",
      q: "What does Studio Pro add?",
      a: `Insights: a theme for each next group class with automatic notices to students, people to act on, corrections that keep coming back, and a monthly brief. Plus Ask InBetween. ${formatMoney(PRICES.studio_pro_monthly)} a month for the whole studio, ${PRICES.studio_pro_trial_days} days free.`,
      topics: ["billing", "ask"],
    },
    {
      id: "cancel",
      q: "Can I cancel the trial?",
      a: "Yes, from Plans & billing at any time before the trial ends. Nothing is charged and the studio goes back to Free.",
      topics: ["billing"],
    },
    {
      id: "premium",
      q: "How do I offer Premium to my students?",
      a: `Turn on Premium for students in Plans & billing. The studio pays ${formatMoney(PRICES.student_premium_monthly)} per active student per month and every student gets the Premium app.`,
      topics: ["billing"],
    },
  ];
}

export function HelpWindow({ open, onClose, studioName }: { open: boolean; onClose: () => void; studioName: string }) {
  const [query, setQuery] = useState("");
  const [topic, setTopic] = useState<"all" | Topic>("all");
  const [openId, setOpenId] = useState<string | null>("see");
  const [subject, setSubject] = useState<"billing" | "getting_started" | "privacy" | "ask" | "other">("billing");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const items = faq(studioShortName(studioName)).filter(
    (f) => (topic === "all" || f.topics.includes(topic)) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)),
  );

  return (
    <Modal open={open} onClose={onClose} title="Help & support" sub="Find an answer in seconds, or write to a real person." icon={<CircleHelp size={16} aria-hidden />} width={960}>
      <div className="grid" style={{ gridTemplateColumns: "minmax(0,1.25fr) minmax(0,1fr)" }}>
        <section className="flex min-w-0 flex-col gap-3.5 px-6 pb-6 pt-5" aria-labelledby="help-faq">
          <label className="s-input-wrap s-input-wrap--pill">
            <Search size={16} aria-hidden />
            <input
              type="search"
              className="s-input"
              placeholder="Search help articles…"
              aria-label="Search help articles"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <div className="-mx-1 flex gap-1.5 overflow-x-auto p-1" role="group" aria-label="Help topics">
            {TOPICS.map((t) => (
              <button
                key={t.value}
                type="button"
                aria-pressed={topic === t.value}
                className="s-chip flex-none"
                style={{ minHeight: 32 }}
                onClick={() => setTopic(t.value)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex items-baseline justify-between pt-1">
            <h3 id="help-faq" className="text-[15px] font-medium">
              Frequently asked
            </h3>
            <button type="button" className="inline-flex items-center gap-1.5 text-[13px] text-[var(--s-text-2)] hover:text-white" onClick={() => showToast("Demo: the help centre is not online yet")}>
              <FileText size={14} aria-hidden /> All articles
            </button>
          </div>
          <ul className="m-0 list-none p-0">
            {items.map((f) => {
              const isOpen = openId === f.id;
              return (
                <li key={f.id} className="border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`faq-${f.id}`}
                    className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left text-[14px] font-medium"
                    onClick={() => setOpenId(isOpen ? null : f.id)}
                  >
                    <span className="min-w-0 flex-1">{f.q}</span>
                    <span className="inline-flex h-7 w-7 flex-none items-center justify-center rounded-full border border-white/15 text-[var(--s-text-2)]">
                      {isOpen ? <Minus size={13} aria-hidden /> : <Plus size={13} aria-hidden />}
                    </span>
                  </button>
                  {isOpen ? (
                    <p id={`faq-${f.id}`} className="mb-3.5 mr-10 text-[13.5px] leading-relaxed text-[var(--s-text-2)]">
                      {f.a}
                    </p>
                  ) : null}
                </li>
              );
            })}
            {items.length === 0 ? <li className="py-6 text-center text-[13.5px] text-[var(--s-text-3)]">No article matches. Write to us on the right.</li> : null}
          </ul>
        </section>

        <section className="flex min-w-0 flex-col gap-3 border-l border-white/10 bg-black/20 px-6 pb-6 pt-5" aria-labelledby="help-msg">
          <div className="flex items-center gap-3">
            <span className="flex -space-x-2">
              {SUPPORT.agents.map((a) => (
                <Avatar key={a} name={a} size={32} />
              ))}
            </span>
            <span>
              <h3 id="help-msg" className="text-[15px] font-medium">
                Message customer service
              </h3>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--s-text-3)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--s-green)]" aria-hidden /> Online · {SUPPORT.reply_time}
              </span>
            </span>
          </div>
          <form
            className="flex flex-col gap-3"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (message.trim().length < 5) {
                setError("Tell us a little more so we can help.");
                return;
              }
              setError(null);
              studioActions.sendSupportMessage({ topic: subject, message });
              setMessage("");
            }}
          >
            <Select
              label="Topic"
              value={subject}
              onChange={setSubject}
              options={[
                { value: "billing", label: "Plans & billing" },
                { value: "getting_started", label: "Getting started" },
                { value: "privacy", label: "Coaches & privacy" },
                { value: "ask", label: "Ask InBetween" },
                { value: "other", label: "Something else" },
              ]}
            />
            <div className="s-field">
              <label htmlFor="help-message" className="s-label">
                Message
              </label>
              <textarea
                id="help-message"
                className="s-input"
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what you need. Add the page and what you expected to see."
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "help-err" : undefined}
              />
              {error ? (
                <span id="help-err" className="s-field-error">
                  {error}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-dashed border-white/25 px-4 text-[13px] text-[var(--s-text-2)] hover:bg-white/[0.04]"
                onClick={() => showToast("Demo: nothing was sent")}
              >
                <Paperclip size={14} aria-hidden /> Attach a screenshot
              </button>
              <Button type="submit" variant="white" iconAfter={<ArrowRight size={16} aria-hidden />}>
                Send message
              </Button>
            </div>
          </form>
          <p className="text-[12.5px] text-[var(--s-text-3)]">{SUPPORT.hours}. We never open lesson recordings to answer a question.</p>
          <ul className="m-0 mt-1 flex list-none flex-col gap-1 border-t border-white/10 p-0 pt-3">
            <li>
              <a href={`mailto:${SUPPORT.email}`} className="flex min-h-10 items-center gap-3 rounded-[12px] px-2 text-[14px] hover:bg-white/[0.04]">
                <Mail size={15} aria-hidden /> {SUPPORT.email}
              </a>
            </li>
            <li>
              <button
                type="button"
                className="flex min-h-10 w-full items-center gap-3 rounded-[12px] px-2 text-left text-[14px] hover:bg-white/[0.04]"
                onClick={() => showToast("Demo: nothing was sent")}
              >
                <CalendarDays size={15} aria-hidden /> Book a {SUPPORT.setup_call_minutes}-minute setup call
              </button>
            </li>
          </ul>
        </section>
      </div>
    </Modal>
  );
}
