"use client";

// Ask InBetween on the Overview. On Studio Free the questions lead to the locked
// Ask screen; on Pro they open Ask InBetween with the question.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUp } from "lucide-react";
import { useState } from "react";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { CornerArrow, Orb, ProBadge } from "../ui";

export function AskCard({ suggestions, isPro }: { suggestions: string[]; isPro: boolean }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const href = (question: string) =>
    isPro && question ? `${STUDIO_BASE}/ask?q=${encodeURIComponent(question)}` : `${STUDIO_BASE}/ask`;

  return (
    <section className="s-card flex min-h-0 flex-col" style={{ padding: "20px 20px 20px 24px" }} aria-labelledby="ov-ask">
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-2.5">
          <h2 id="ov-ask" className="s-card-title" style={{ fontSize: 17 }}>
            Ask InBetween
          </h2>
          {isPro ? null : <ProBadge />}
        </span>
        <Link href={`${STUDIO_BASE}/ask`} aria-label="Open Ask InBetween" className="rounded-full">
          <CornerArrow />
        </Link>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-1 py-4 text-center">
        <Orb size={84} />
        <p className="mt-3 text-[18px] font-medium leading-6">How can I help your studio today?</p>
        <p className="text-[13.5px] leading-[18px] text-[var(--s-text-3)]">
          Answers from studio totals. Private coaches stay private.
        </p>
        <div className="mt-3.5 flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <Link key={s} href={href(s)} className="s-suggest">
              {s}
            </Link>
          ))}
        </div>
      </div>

      <form
        className="s-ask-field"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(href(q.trim()));
        }}
      >
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ask anything…"
          aria-label="Ask InBetween a question"
        />
        <button type="submit" className="s-ask-send" aria-label="Send">
          <ArrowUp size={18} strokeWidth={2.4} aria-hidden />
        </button>
      </form>
    </section>
  );
}
