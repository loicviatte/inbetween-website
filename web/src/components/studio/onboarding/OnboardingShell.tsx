"use client";

// Frame of sign-up and studio set-up: no sidebar; brand on the left, the account and
// Help on the right. Holds the set-up answers shared by the three steps, kept in this
// browser tab only (sessionStorage). Nothing is sent.

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, CircleHelp } from "lucide-react";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { STUDIO_BASE } from "@/lib/studio/constants";
import type { Studio } from "@/lib/studio/types";
import { HelpWindow } from "../shell/HelpWindow";
import { Avatar } from "../ui";

export interface SetupInvite {
  id: string;
  name: string;
  email: string;
  style: string;
}

export interface SetupState {
  studioName: string;
  city: string;
  styles: string[];
  coachesRange: number;
  studentsRange: number;
  booking: string | null;
  myStyle: string;
  mySharing: "shares_details" | "counts_only";
  invites: SetupInvite[];
  premium: boolean;
}

const KEY = "studio.setup";
const Ctx = createContext<{ state: SetupState; set: (patch: Partial<SetupState>) => void } | null>(null);

export function useSetup() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useSetup must be used inside OnboardingShell");
  return c;
}

export function OnboardingShell({ studio, initial, children }: { studio: Studio; initial: SetupState; children: ReactNode }) {
  const pathname = usePathname();
  const [state, setState] = useState<SetupState>(initial);
  const [help, setHelp] = useState(false);
  const inSetup = pathname.startsWith(`${STUDIO_BASE}/setup`);

  useEffect(() => {
    // Restore answers from this tab after hydration.
    const saved = window.sessionStorage.getItem(KEY);
    if (saved) {
      try {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setState({ ...initial, ...JSON.parse(saved) });
      } catch {
        /* ignore a broken value */
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (patch: Partial<SetupState>) =>
    setState((s) => {
      const next = { ...s, ...patch };
      window.sessionStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });

  return (
    <Ctx.Provider value={{ state, set }}>
      <div className="s-onb">
        <header className="flex items-center justify-between gap-4">
          <Link href={STUDIO_BASE} className="s-top-brand" aria-label="InBetween Studio">
            <Image src="/images/icon_name_white.png" alt="" width={128} height={17} priority />
            <span className="s-top-brand-sep" aria-hidden />
            <span>Studio</span>
          </Link>
          <span className="flex items-center gap-3">
            {inSetup ? (
              <span className="flex items-center gap-2.5">
                <Avatar name={studio.owner.full_name} size={36} me />
                <span className="flex flex-col leading-tight">
                  <span className="text-[13.5px] font-medium">{studio.owner.full_name}</span>
                  <span className="s-truncate max-w-[200px] text-[12px] text-[var(--s-text-2)]">{state.studioName || studio.name}</span>
                </span>
              </span>
            ) : null}
            <button type="button" className="s-iconbtn" aria-label="Help" title="Help" onClick={() => setHelp(true)}>
              <CircleHelp size={17} aria-hidden />
            </button>
          </span>
        </header>
        <main id="studio-main" className="flex flex-col gap-6">
          {children}
        </main>
        <HelpWindow open={help} onClose={() => setHelp(false)} studioName={state.studioName || studio.name} />
      </div>
    </Ctx.Provider>
  );
}

/** 1 Studio — 2 Coaches — 3 Plan */
export function Stepper({ current }: { current: 1 | 2 | 3 }) {
  const steps = ["Studio", "Coaches", "Plan"];
  return (
    <nav aria-label="Set-up steps" className="mx-auto flex items-center gap-3 rounded-full border border-[var(--s-border)] px-2 py-2" style={{ background: "var(--s-side-bg)", boxShadow: "var(--s-card-shadow)" }}>
      {steps.map((s, i) => {
        const n = (i + 1) as 1 | 2 | 3;
        const done = n < current;
        const on = n === current;
        return (
          <span key={s} className="flex items-center gap-3">
            {i > 0 ? <span aria-hidden className="block h-px w-24 sm:w-32" style={{ background: n <= current ? "#ffffff" : "rgba(255,255,255,0.2)" }} /> : null}
            <span className="flex items-center gap-2 pr-2 text-[14px]" aria-current={on ? "step" : undefined}>
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[12.5px] font-semibold"
                style={
                  done
                    ? { background: "#ffffff", color: "#000000" }
                    : on
                      ? { background: "var(--s-gold-grad)", color: "var(--s-on-gold)", boxShadow: "0 0 0 4px rgba(240,194,74,0.18)" }
                      : { border: "1px dashed rgba(255,255,255,0.35)", color: "var(--s-text-2)" }
                }
              >
                {done ? <Check size={14} strokeWidth={3} aria-hidden /> : n}
              </span>
              <span className={on || done ? "font-medium text-white" : "text-[var(--s-text-2)]"}>{s}</span>
              {done ? <span className="s-sr-only">(done)</span> : null}
            </span>
          </span>
        );
      })}
    </nav>
  );
}
