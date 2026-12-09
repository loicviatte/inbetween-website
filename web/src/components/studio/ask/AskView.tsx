"use client";

// Ask InBetween on Studio Pro (DST-AI). Live: the question goes to the studio-ask
// function (answers from the studio's own numbers; private coaches stay counts) and the
// conversation is saved. Demo: a suggested question shows its fixture answer, any other
// question the fixed demo answer; nothing is sent anywhere.

import { Check, CircleHelp, Eye, History, Lock, MicOff, Mic, Paperclip, PenLine, Send, Sparkles, WandSparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { showToast, studioActions } from "@/lib/studio/actions";
import { askStudio } from "@/lib/studio/server-actions";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { ASK_DEMO_REPLY_MS } from "@/lib/studio/constants";
import { dayMonth, firstName } from "@/lib/studio/format";
import type { AskContext, Chat, ChatMessage, CoachRow, IsoDate } from "@/lib/studio/types";
import { Select } from "../controls";
import { ExportButton } from "../ExportButton";
import { Orb, PageHeader } from "../ui";
import { ChatMessages } from "./ChatMessages";

function SideCard({ icon: Icon, title, children, id }: { icon: typeof Eye; title: string; children: React.ReactNode; id: string }) {
  return (
    <section className="s-card" style={{ padding: 20 }} aria-labelledby={id}>
      <span className="flex items-center gap-3">
        <span className="s-icon-badge">
          <Icon size={14} aria-hidden />
        </span>
        <h2 id={id} className="s-card-title" style={{ fontSize: 15 }}>
          {title}
        </h2>
      </span>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function AskView({
  chat,
  ctx,
  coaches,
  monthName,
  studioShort,
  asOf,
  initialQuestion,
  trialDaysLeft,
  live = false,
}: {
  chat: Chat;
  ctx: AskContext;
  coaches: CoachRow[];
  monthName: string;
  studioShort: string;
  asOf: IsoDate;
  initialQuestion: string | null;
  trialDaysLeft: number | null;
  /** A signed-in studio: real answers and saved conversations. */
  live?: boolean;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<ChatMessage[]>(chat.messages);
  const [draft, setDraft] = useState("");
  const [scope, setScope] = useState("all");
  const [activeChat, setActiveChat] = useState(chat.id);
  const scrollRef = useRef<HTMLDivElement>(null);
  const asked = useRef(false);
  const [typing, setTyping] = useState(false);
  const replyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (replyTimer.current) clearTimeout(replyTimer.current);
  }, []);

  const pending = useRef(0);
  /** Live: the question shows at once, the answer when the function replies. */
  const askLive = async (question: string) => {
    const n = Date.now();
    const ticket = ++pending.current;
    setMessages((m) => [...m, { id: `q-${n}`, role: "user", text: question }]);
    setDraft("");
    setTyping(true);
    const r = await askStudio({ question, chatId: activeChat === "new" ? null : activeChat });
    if (ticket !== pending.current) return; // stopped, or a new chat was opened
    setTyping(false);
    if ("demo" in r) return;
    if (!r.ok) {
      showToast(r.error);
      setMessages((m) => m.filter((x) => x.id !== `q-${n}`));
      setDraft(question);
      return;
    }
    setMessages((m) => [...m, r.message]);
    if (activeChat !== r.chatId) {
      setActiveChat(r.chatId);
      window.history.replaceState(null, "", `${STUDIO_BASE}/ask?chat=${r.chatId}`);
    }
  };

  /** Demo: the question shows at once, the fixture answer after a short "typing" pause. */
  const ask = (q: string) => {
    const question = q.trim();
    if (!question || typing) return;
    if (live) {
      void askLive(question);
      return;
    }
    studioActions.askQuestion(question);
    const answer = ctx.answers[question] ?? ctx.fallback;
    const n = Date.now();
    setMessages((m) => [...m, { id: `q-${n}`, role: "user", text: question }]);
    setDraft("");
    setTyping(true);
    replyTimer.current = setTimeout(() => {
      setMessages((m) => [...m, { ...answer, id: `${answer.id}-${n}` }]);
      setTyping(false);
    }, ASK_DEMO_REPLY_MS);
  };

  const stopReply = () => {
    pending.current++;
    if (replyTimer.current) clearTimeout(replyTimer.current);
    setTyping(false);
  };

  // A question passed from the Overview (?q=) is asked once on arrival.
  useEffect(() => {
    if (initialQuestion && !asked.current) {
      asked.current = true;
      ask(initialQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  // Keep the latest message in view, scrolling the conversation only (not the page).
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  const started = new Date(chat.started_at);
  const time = `${String(started.getUTCHours()).padStart(2, "0")}:${String(started.getUTCMinutes()).padStart(2, "0")}`;

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-baseline gap-x-4">
            Ask InBetween
            <span className="text-[14px] font-normal text-[var(--s-text-3)]">
              Studio Pro{trialDaysLeft !== null ? " trial" : ""} · answers from all studio data
            </span>
          </span>
        }
        actions={<ExportButton view="ask-chat" label="Export chat" />}
      />

      <div className="grid gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section
          className="s-card flex flex-col overflow-hidden"
          style={{ padding: 0, height: "max(600px, calc(100dvh - 200px))" }}
          aria-labelledby="ask-conv"
        >
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
            <span className="s-icon-badge">
              <WandSparkles size={14} aria-hidden />
            </span>
            <h2 id="ask-conv" className="s-card-title" style={{ fontSize: 15 }}>
              Conversation
            </h2>
            <span className="text-[13px] text-[var(--s-text-3)]">
              {chat.example ? "Example" : `${studioShort} studio totals · ${monthName}`}
            </span>
            <button
              type="button"
              className="s-btn s-btn--outline s-btn--sm ml-auto"
              onClick={() => {
                stopReply();
                setMessages([]);
                setActiveChat("new");
                if (live) window.history.replaceState(null, "", `${STUDIO_BASE}/ask`);
              }}
            >
              <PenLine size={14} aria-hidden /> New chat
            </button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5 py-5" aria-live="polite">
            {messages.length ? (
              <>
                <p className="mb-5 text-center text-[12.5px] text-[var(--s-text-3)]">
                  {chat.started_at.slice(0, 10) === asOf.slice(0, 10) ? "Today" : dayMonth(chat.started_at)} · {time}
                </p>
                <ChatMessages
                  messages={messages}
                  interactive
                  onRegenerate={() => showToast(live ? "Ask the question again to get a new answer" : "Demo: the answer stays the same")}
                />
                {typing ? (
                  <p className="mt-5 flex items-center gap-3 text-[13px] text-[var(--s-text-3)]">
                    <Orb size={28} />
                    <span className="s-typing" aria-hidden>
                      <span />
                      <span />
                      <span />
                    </span>
                    <span className="s-sr-only">InBetween is writing an answer</span>
                  </p>
                ) : null}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 py-16 text-center">
                <Sparkles size={22} aria-hidden className="text-[var(--s-gold)]" />
                <p className="text-[15px] font-medium">Ask about your studio</p>
                <p className="text-[13px] text-[var(--s-text-3)]">Answers come from studio totals. Private coaches stay counts.</p>
              </div>
            )}
          </div>

          <form
            className="m-4 mt-0 rounded-[22px] border border-white/15 bg-black/30 p-2"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            <label className="flex items-start gap-2 px-2 py-2">
              <Sparkles size={15} aria-hidden className="mt-1 flex-none text-[var(--s-gold)]" />
              <span className="s-sr-only">Ask InBetween a question</span>
              <textarea
                rows={1}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    ask(draft);
                  }
                }}
                placeholder="Ask about readiness, practice, lessons or competitions…"
                className="s-ask-input min-h-7 flex-1 resize-none border-0 bg-transparent text-[15px] outline-none placeholder:text-[var(--s-text-4)]"
              />
            </label>
            <div className="flex items-center gap-2">
              <button type="button" className="s-iconbtn s-iconbtn--sm" aria-label="Attach a file" onClick={() => showToast("Demo: nothing was sent")}>
                <Paperclip size={15} aria-hidden />
              </button>
              <Select
                label="Scope"
                variant="pill"
                value={scope}
                onChange={setScope}
                options={[
                  { value: "all", label: "Scope: All coaches" },
                  ...coaches.map((c) => ({ value: c.id, label: `Scope: ${c.sharing === "private" ? "Private coach" : firstName(c.full_name)}` })),
                ]}
              />
              <button type="button" className="s-iconbtn s-iconbtn--sm s-iconbtn--flat ml-auto" aria-label="Dictate" onClick={() => showToast("Demo: voice input is not on")}>
                <Mic size={16} aria-hidden />
              </button>
              <button type="submit" className="s-btn s-btn--white s-btn--sm" disabled={!draft.trim() || typing}>
                Send <Send size={14} aria-hidden />
              </button>
            </div>
          </form>
        </section>

        <div className="flex flex-col gap-4">
          <SideCard icon={CircleHelp} title="Suggested questions" id="ask-sugg">
            <div className="flex flex-wrap gap-2">
              {ctx.suggestions.map((s) => (
                <button key={s} type="button" className="s-suggest" style={{ minHeight: 34, fontSize: 13 }} onClick={() => ask(s)}>
                  {s}
                </button>
              ))}
            </div>
          </SideCard>

          <SideCard icon={Eye} title="What the AI can see" id="ask-see">
            <ul className="s-rows m-0 list-none p-0">
              <li className="flex gap-3 py-3">
                <span className="s-icon-badge s-icon-badge--lg">
                  <Check size={15} aria-hidden className="text-[var(--s-green)]" />
                </span>
                <span>
                  <span className="block text-[14.5px] font-medium">{ctx.sharing_coaches.length} coaches share details</span>
                  <span className="text-[13px] text-[var(--s-text-3)]">
                    {ctx.sharing_coaches.map(firstName).join(", ")}: names, readiness and corrections
                  </span>
                </span>
              </li>
              {ctx.private_coaches.length ? (
                <li className="flex gap-3 py-3">
                  <span className="s-icon-badge s-icon-badge--lg" style={{ borderStyle: "dashed" }}>
                    <Lock size={14} aria-hidden />
                  </span>
                  <span>
                    <span className="block text-[14.5px] font-medium">
                      {ctx.private_coaches.length} private {ctx.private_coaches.length === 1 ? "coach" : "coaches"}: counts only
                    </span>
                    <span className="text-[13px] text-[var(--s-text-3)]">{ctx.private_coaches.join(", ")}. No names, no per-student data.</span>
                  </span>
                </li>
              ) : null}
              <li className="flex gap-3 py-3">
                <span className="s-icon-badge s-icon-badge--lg">
                  <MicOff size={14} aria-hidden className="text-[var(--s-red)]" />
                </span>
                <span>
                  <span className="block text-[14.5px] font-medium">Never lesson audio</span>
                  <span className="text-[13px] text-[var(--s-text-3)]">It reads studio totals, never recordings or transcripts.</span>
                </span>
              </li>
            </ul>
          </SideCard>

          <SideCard icon={History} title="Recent chats" id="ask-recent">
            <ul className="m-0 flex list-none flex-col p-0">
              {ctx.recent.length === 0 ? <li className="px-3 py-2 text-[13px] text-[var(--s-text-3)]">Your questions will appear here.</li> : null}
              {ctx.recent.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="flex w-full items-center gap-3 rounded-[14px] px-3 py-2.5 text-left hover:bg-white/[0.05] aria-[current=true]:bg-black/30"
                    aria-current={activeChat === c.id}
                    onClick={() => {
                      stopReply();
                      if (live) {
                        router.push(`${STUDIO_BASE}/ask?chat=${c.id}`);
                        return;
                      }
                      setActiveChat(c.id);
                      if (c.id === chat.id) setMessages(chat.messages);
                      else {
                        // Demo: an older chat is rebuilt from the fixture answer to its question.
                        const answer = ctx.answers[c.title] ?? ctx.fallback;
                        setMessages([
                          { id: `q-${c.id}`, role: "user", text: c.title },
                          { ...answer, id: `${answer.id}-${c.id}` },
                        ]);
                      }
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate text-[14px]">{c.title}</span>
                    <span className="text-[12.5px] text-[var(--s-text-3)]">{c.at === asOf.slice(0, 10) ? "Today" : dayMonth(c.at)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </SideCard>
        </div>
      </div>
    </>
  );
}
