"use client";

import { hero, type Role } from "@/content/home";
import { useShell } from "./DomeShell";

/** "I'm a dancer / I'm a coach" toggle. Switches .wb[data-role]. */
export function RolePicker() {
  const { role, setRole } = useShell();
  return (
    <div className="rp" role="group" aria-label={hero.pickerLabel}>
      {(["dancer", "coach"] as Role[]).map((r) => (
        <button key={r} type="button" aria-pressed={role === r} onClick={() => setRole(r)}>
          {hero.picks[r]}
        </button>
      ))}
    </div>
  );
}

/**
 * Hero title for both roles. Only the chosen one renders, so the page keeps a
 * single visible h1. The rotating word is aria-hidden; screen readers get the
 * first word from the .sr span (with its trailing space).
 */
export function HeroTitle() {
  const { role } = useShell();
  const c = hero[role];
  // Loop: the list ends with the first word again so the last step is seamless.
  const loop = [...c.words, c.words[0]];
  return (
    <div className="hero-t">
      <h1 className="wb-h1">
        {c.before}
        <br />
        {c.lead}{" "}
        <span className="wx" aria-hidden="true">
          <span className={`wx-in ${role === "coach" ? "wxc" : "wxd"}`}>
            {loop.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </span>
        </span>
        <span className="sr">{c.words[0]} </span>
        {c.after}
      </h1>
      <p className="wb-lead">{c.sub}</p>
    </div>
  );
}
