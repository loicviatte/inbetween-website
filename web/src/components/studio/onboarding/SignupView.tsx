"use client";

// Create a studio account, or sign in (DST-SignIn). With Supabase configured the form
// creates the account (role studio_owner) or opens the session, then set-up step 1 or
// the overview. Without it (local demo) it only opens the demo's set-up.

import Link from "next/link";
import { ArrowRight, Gift, Layers, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { showToast } from "@/lib/studio/actions";
import { signInOwner, signUpOwner } from "@/lib/studio/server-actions";
import { PRICES, STUDIO_BASE } from "@/lib/studio/constants";
import { InfoTip } from "../controls";
import { Button, Orb } from "../ui";

/** Example bars, not anyone's data (the card says "example"). */
const EXAMPLE = [
  { m: "May", h: 18 },
  { m: "Jun", h: 24 },
  { m: "Jul", h: 20 },
  { m: "Aug", h: 36 },
  { m: "Sep", h: 52 },
  { m: "Oct", h: 76 },
];

function GoogleMark() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4z" />
    </svg>
  );
}

function AppleMark() {
  return (
    <svg width="15" height="17" viewBox="0 0 17 20" aria-hidden fill="currentColor">
      <path d="M14.1 10.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9A5 5 0 0 0 1.1 7.3c-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.3-.8 1.5 0 2 .8 3.3.8 1.4 0 2.3-1.2 3.1-2.5a11 11 0 0 0 1.4-2.9c0-.1-2.5-1-2.5-4zM11.6 3a4.6 4.6 0 0 0 1.1-3.3A4.7 4.7 0 0 0 9.6 1.3a4.4 4.4 0 0 0-1.1 3.2c1.2.1 2.4-.6 3.1-1.5z" />
    </svg>
  );
}

export function SignupView({ mode = "signup", live = false }: { mode?: "signup" | "signin"; live?: boolean }) {
  const signin = mode === "signin";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) next.email = "Enter a full email address.";
    if (signin ? !password : password.length < 8 || !/\d/.test(password)) {
      next.password = signin ? "Enter your password." : "At least 8 characters, with one number.";
    }
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(next.email ? "su-email" : "su-password")?.focus();
      return;
    }
    if (!live) {
      // Local demo without Supabase: full page load so the demo switches to a brand-new studio.
      window.location.assign(signin ? `${STUDIO_BASE}?demo=free` : `${STUDIO_BASE}/setup/studio?demo=new`);
      return;
    }
    setBusy(true);
    const r = signin ? await signInOwner({ email, password }) : await signUpOwner({ email, password });
    setBusy(false);
    if ("demo" in r) return;
    if (!r.ok) {
      setErrors({ form: r.error });
      return;
    }
    if (!signin && "confirm" in r && r.confirm) {
      setSent(true);
      return;
    }
    window.location.assign(signin ? STUDIO_BASE : `${STUDIO_BASE}/setup/studio`);
  };

  return (
    <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
      <section className="s-card flex min-h-[800px] flex-col justify-center" style={{ padding: "40px 56px" }} aria-labelledby="su-title">
        <p className="flex items-center gap-2 text-[13px] text-[var(--s-text-2)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--s-gold)]" aria-hidden /> For studio owners
          <InfoTip>For people who run a dance studio. Coaches and students use the InBetween app.</InfoTip>
        </p>
        <h1 id="su-title" className="s-page-title mt-3">
          {signin ? "Sign in to your studio" : "Create your studio account"}
        </h1>
        <p className="s-page-sub">{signin ? "With the email you used for InBetween." : "Free to start. Next, add your studio and coaches."}</p>

        <div className="mt-7 grid grid-cols-2 gap-2.5">
          <Button variant="dark" icon={<GoogleMark />} onClick={() => showToast("Demo: nothing was sent")}>
            Google
          </Button>
          <Button variant="dark" icon={<AppleMark />} onClick={() => showToast("Demo: nothing was sent")}>
            Apple
          </Button>
        </div>
        <p className="my-6 flex items-center gap-3 text-[13px] text-[var(--s-text-2)]" aria-hidden>
          <span className="h-px flex-1 bg-white/10" /> or with email <span className="h-px flex-1 bg-white/10" />
        </p>

        <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
          <div className="s-field">
            <label htmlFor="su-email" className="s-label" style={{ color: "#fff" }}>
              Work email
            </label>
            <input
              id="su-email"
              type="email"
              className="s-input"
              autoComplete="email"
              placeholder="you@yourstudio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? "su-email-err" : undefined}
            />
            {errors.email ? (
              <span id="su-email-err" className="s-field-error">
                {errors.email}
              </span>
            ) : null}
          </div>
          <div className="s-field">
            <label htmlFor="su-password" className="s-label" style={{ color: "#fff" }}>
              Password
            </label>
            <input
              id="su-password"
              type="password"
              className="s-input"
              autoComplete={signin ? "current-password" : "new-password"}
              placeholder={signin ? "Your password" : "8+ characters, one number"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={errors.password ? true : undefined}
              aria-describedby={errors.password ? "su-password-err" : undefined}
            />
            {errors.password ? (
              <span id="su-password-err" className="s-field-error">
                {errors.password}
              </span>
            ) : null}
          </div>
          {errors.form ? (
            <p role="alert" className="s-field-error text-center">
              {errors.form}
            </p>
          ) : null}
          {sent ? (
            <p role="status" className="text-center text-[14px] text-white">
              Check your inbox: we sent a link to confirm {email}.
            </p>
          ) : null}
          <Button type="submit" variant="gold" className="mt-1 w-full" disabled={busy || sent} iconAfter={<ArrowRight size={16} aria-hidden />}>
            {busy ? (signin ? "Signing in…" : "Creating…") : signin ? "Sign in" : "Create studio account"}
          </Button>
          {!live ? <p className="text-center text-[12.5px] text-[var(--s-gold)]">Demo: no account is created and nothing is sent.</p> : null}
        </form>

        <p className="mt-4 text-center text-[14px] text-[var(--s-text-2)]">
          {signin ? "New to InBetween Studio?" : "Already have an account?"}{" "}
          <Link href={signin ? `${STUDIO_BASE}/signup` : `${STUDIO_BASE}/signin`} className="font-semibold text-white underline underline-offset-2">
            {signin ? "Create an account" : "Sign in"}
          </Link>
        </p>
        <p className="mt-6 border-t border-white/10 pt-6 text-center text-[13px] text-[var(--s-text-2)]">
          By continuing you agree to our{" "}
          <Link href="/terms" className="text-white underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-white underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </section>

      <section className="s-card flex min-h-[800px] flex-col" style={{ padding: "48px" }} aria-labelledby="su-pitch">
        <p className="flex items-center gap-4 text-[13.5px] font-medium text-[var(--s-gold)]">
          <Orb size={44} /> InBetween for studios · Train the gap
        </p>
        <h2 id="su-pitch" className="mt-8 max-w-[440px] text-[31px] font-medium leading-[1.25] tracking-[-0.01em]">
          See how your studio is progressing, without reading anyone&rsquo;s lessons.
        </h2>
        <p className="mt-4 text-[14.5px] text-[var(--s-text-2)]">Built from the corrections your coaches already give.</p>

        <div className="s-block mt-8 flex flex-wrap items-end justify-between gap-x-5 gap-y-4" style={{ padding: 20 }} role="img" aria-label="Example: studio readiness 64%, up 5 points vs last month, rising from May to October">
          <div>
            <p className="whitespace-nowrap text-[13px] text-[var(--s-text-2)]">Studio readiness · example</p>
            <p className="mt-2 flex items-baseline gap-1">
              <span className="s-num text-[29px]">64</span>
              <span className="text-[15px] text-[var(--s-text-2)]">%</span>
            </p>
            <p className="text-[12.5px] text-[var(--s-text-2)]">↑ 5 pts vs last month</p>
          </div>
          <div className="flex min-w-0 flex-1 basis-[180px] items-end justify-end gap-2" aria-hidden>
            {EXAMPLE.map((b, i) => (
              <span key={b.m} className="flex min-w-0 max-w-9 flex-1 flex-col items-center gap-1.5">
                <span className="block w-full rounded-md" style={{ height: b.h * 0.7, background: i === EXAMPLE.length - 1 ? "var(--s-gold)" : "rgba(255,255,255,0.22)" }} />
                <span className={i === EXAMPLE.length - 1 ? "text-[12px] font-medium text-white" : "text-[12px] text-[var(--s-text-2)]"}>{b.m}</span>
              </span>
            ))}
          </div>
        </div>

        <ul className="s-rows m-0 mt-auto list-none p-0">
          {[
            { icon: ShieldCheck, t: "Coaches own their data", b: "Share details or counts only, their choice" },
            { icon: Layers, t: "Aggregated only", b: "No lesson audio, no transcripts" },
            { icon: Gift, t: "Free to start", b: `No time limit. Pro has a ${PRICES.studio_pro_trial_days}-day trial` },
          ].map((r) => (
            <li key={r.t} className="flex items-center gap-3.5 py-3.5" style={{ background: "var(--s-hairline) top / 100% 1px no-repeat" }}>
              <span className="s-icon-badge s-icon-badge--lg" style={{ color: "var(--s-gold)" }}>
                <r.icon size={15} aria-hidden />
              </span>
              <span>
                <span className="block text-[14.5px] font-medium">{r.t}</span>
                <span className="text-[13px] text-[var(--s-text-2)]">{r.b}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
