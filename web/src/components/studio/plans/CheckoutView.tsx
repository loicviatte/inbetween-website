"use client";

// Start the Pro trial (DST-Checkout). DEMO ONLY: no payment SDK, nothing is sent or
// stored; the form checks the shape of what is typed, then shows the trial page.
// Autofill is off on card fields so a real card is never kept by the browser here.

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CreditCard, FileText, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useState } from "react";
import { studioActions } from "@/lib/studio/actions";
import { PRICES, STUDIO_BASE, TRIAL_REMINDER_DAYS_BEFORE } from "@/lib/studio/constants";
import { dayMonth, formatMoney } from "@/lib/studio/format";
import type { IsoDate, Studio } from "@/lib/studio/types";
import { InfoTip, Select, Switch } from "../controls";
import { Button, ButtonLink, PageHeader } from "../ui";

export function addDays(date: IsoDate, n: number): IsoDate {
  const d = new Date(date);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString();
}

type Errors = Partial<Record<"card" | "expiry" | "cvc" | "name" | "email", string>>;

function check(f: { card: string; expiry: string; cvc: string; name: string; email: string }, asOf: IsoDate): Errors {
  const e: Errors = {};
  if (f.card.replace(/\s/g, "").length !== 16) e.card = "Enter the 16 digits of the card.";
  const m = /^(\d{2})\s*\/\s*(\d{2})$/.exec(f.expiry);
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) e.expiry = "Use MM / YY.";
  else {
    const now = new Date(asOf);
    const y = 2000 + Number(m[2]);
    if (y < now.getUTCFullYear() || (y === now.getUTCFullYear() && Number(m[1]) < now.getUTCMonth() + 1)) e.expiry = "This card has expired.";
  }
  if (!/^\d{3,4}$/.test(f.cvc)) e.cvc = "3 digits on the back.";
  if (f.name.trim().length < 2) e.name = "Enter the name on the card.";
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a full email address.";
  return e;
}

function Field({
  id,
  label,
  error,
  children,
  aside,
}: {
  id: string;
  label: React.ReactNode;
  error?: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className="s-field">
      <span className="flex items-center gap-1.5">
        <label htmlFor={id} className="s-label">
          {label}
        </label>
        {aside}
      </span>
      {children}
      {error ? (
        <span id={`${id}-err`} className="s-field-error">
          {error}
        </span>
      ) : null}
    </div>
  );
}

export function CheckoutView({ studio, coaches, students }: { studio: Studio; coaches: number; students: number }) {
  const start = studio.as_of;
  const end = addDays(start, PRICES.studio_pro_trial_days);
  const reminder = addDays(end, -TRIAL_REMINDER_DAYS_BEFORE);
  const year = new Date(end).getUTCFullYear();

  const [f, setF] = useState({ card: "", expiry: "", cvc: "", name: studio.owner.full_name, email: studio.owner.email, country: "gb", vat: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [premium, setPremium] = useState(false);
  const premiumTotal = students * PRICES.student_premium_monthly;
  const firstCharge = PRICES.studio_pro_monthly + (premium ? premiumTotal : 0);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let v = e.target.value;
    if (k === "card") v = v.replace(/[^\d]/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
    if (k === "expiry") v = v.replace(/[^\d]/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1 / $2");
    if (k === "cvc") v = v.replace(/[^\d]/g, "").slice(0, 4);
    setF({ ...f, [k]: v });
  };
  const inv = (k: keyof Errors) => ({ "aria-invalid": errors[k] ? true : undefined, "aria-describedby": errors[k] ? `co-${k}-err` : undefined });

  const submit = () => {
    const e = check(f, studio.as_of);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(`co-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    studioActions.submitCheckout({ plan: "studio_pro", premium: String(premium) });
    // Full page load: the shell (sidebar, plan) is a layout and must re-render as Pro.
    window.location.assign(`${STUDIO_BASE}/plans/trial-started?demo=pro`);
  };

  return (
    <>
      <PageHeader
        title={`Start your ${PRICES.studio_pro_trial_days}-day Pro trial`}
        sub="Studio Pro for the whole studio. Nothing is charged today."
        actions={
          <ButtonLink href={`${STUDIO_BASE}/plans`} variant="dark" icon={<ArrowLeft size={16} aria-hidden />}>
            Back to plans
          </ButtonLink>
        }
      />

      <div className="grid items-start gap-4" style={{ gridTemplateColumns: "minmax(0,1.7fr) minmax(340px,1fr)" }}>
        <form
          className="s-card flex flex-col gap-4"
          style={{ padding: 20 }}
          aria-labelledby="co-pay"
          noValidate
          autoComplete="off"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <span className="flex flex-wrap items-center gap-3">
            <span className="s-icon-badge">
              <CreditCard size={14} aria-hidden />
            </span>
            <h2 id="co-pay" className="s-card-title" style={{ fontSize: 15 }}>
              Payment details
            </h2>
            <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--s-text-3)]">
              <Lock size={13} aria-hidden /> Encrypted. Coaches never see billing.
            </span>
          </span>

          <p className="rounded-[14px] border border-dashed border-[var(--s-gold-line)] px-3.5 py-2 text-[13px] text-[var(--s-gold)]">
            Demo: no payment is taken. Card details are not sent or stored.
          </p>

          <Field id="co-card" label="Card number" error={errors.card}>
            <span className="s-input-wrap">
              <CreditCard size={16} aria-hidden />
              <input id="co-card" className="s-input" inputMode="numeric" autoComplete="off" placeholder="1234 1234 1234 1234" value={f.card} onChange={set("card")} {...inv("card")} />
            </span>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="co-expiry" label="Expiry" error={errors.expiry}>
              <input id="co-expiry" className="s-input" inputMode="numeric" autoComplete="off" placeholder="MM / YY" value={f.expiry} onChange={set("expiry")} {...inv("expiry")} />
            </Field>
            <Field id="co-cvc" label="CVC" error={errors.cvc}>
              <input id="co-cvc" className="s-input" inputMode="numeric" autoComplete="off" placeholder="3 digits" value={f.cvc} onChange={set("cvc")} {...inv("cvc")} />
            </Field>
          </div>
          <Field id="co-name" label="Name on card" error={errors.name}>
            <input id="co-name" className="s-input" autoComplete="off" value={f.name} onChange={set("name")} {...inv("name")} />
          </Field>

          <div className="border-t border-white/10" />

          <Field id="co-email" label="Billing email" error={errors.email} aside={<InfoTip>Invoices and the trial reminder go here.</InfoTip>}>
            <input id="co-email" type="email" className="s-input" value={f.email} onChange={set("email")} {...inv("email")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Country"
              value={f.country}
              onChange={(country) => setF({ ...f, country })}
              options={[
                { value: "gb", label: "United Kingdom" },
                { value: "ie", label: "Ireland" },
                { value: "fr", label: "France" },
                { value: "ch", label: "Switzerland" },
                { value: "us", label: "United States" },
              ]}
            />
            <Field
              id="co-vat"
              label={
                <>
                  VAT number <span className="font-normal text-[var(--s-text-3)]">(optional)</span>
                </>
              }
            >
              <input id="co-vat" className="s-input" placeholder="GB 123 4567 89" value={f.vat} onChange={set("vat")} />
            </Field>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 text-[13px] text-[var(--s-text-3)]">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck size={14} aria-hidden /> Card checked today, charged only on {dayMonth(end)} if you keep Pro.
            </span>
            <Link href={`${STUDIO_BASE}/plans`} className="s-link">
              Compare Free and Pro <ArrowRight size={14} aria-hidden />
            </Link>
          </div>
          <button type="submit" hidden />
        </form>

        <aside className="s-card flex flex-col gap-4" style={{ padding: 20 }} aria-labelledby="co-sum">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <FileText size={14} aria-hidden />
            </span>
            <h2 id="co-sum" className="s-card-title" style={{ fontSize: 15 }}>
              Order summary
            </h2>
          </span>
          <div className="flex items-center gap-3">
            <span className="s-icon-badge s-icon-badge--lg" style={{ color: "var(--s-gold)" }}>
              <Sparkles size={15} aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-medium">Studio Pro</span>
              <span className="text-[13px] text-[var(--s-text-3)]">
                {coaches} coaches · {students} students
              </span>
            </span>
            <span className="text-[14px] font-semibold">
              {formatMoney(PRICES.studio_pro_monthly, { decimals: true })}
              <span className="font-normal text-[var(--s-text-3)]">/month</span>
            </span>
          </div>
          <div className="rounded-[22px] bg-black/40 p-4">
            <p className="flex items-baseline justify-between">
              <span className="text-[14px] font-medium">Today</span>
              <span className="s-num text-[30px]">{formatMoney(0, { decimals: true })}</span>
            </p>
            <p className="text-[13px] text-[var(--s-text-3)]">
              Free trial, {dayMonth(start)} to {dayMonth(end)}
            </p>
            <p className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3 text-[13.5px]">
              <span className="text-[var(--s-text-2)]">
                First charge{" "}
                <strong className="font-semibold text-white">
                  {dayMonth(end)} {year}
                </strong>
              </span>
              <strong className="font-semibold">{formatMoney(firstCharge, { decimals: true })}</strong>
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-[22px] border border-dashed border-white/20 px-4 py-3">
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-x-2 text-[14px] font-medium">
                Premium for all students
                <InfoTip>Every active student gets the Premium app. Added to the monthly charge; turn it off any time in Plans & billing.</InfoTip>
                <span className="font-normal text-[var(--s-text-3)]">Optional</span>
              </span>
              <span className="text-[13px] text-[var(--s-text-2)]">
                {students} × {formatMoney(PRICES.student_premium_monthly)} = <strong className="font-semibold text-white">{formatMoney(premiumTotal, { decimals: true })}/month</strong>
              </span>
            </span>
            <Switch label="Premium for all students" checked={premium} onChange={setPremium} />
          </div>
          <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[14px]">
            <li className="flex items-center gap-3">
              <Check size={15} aria-hidden className="text-[var(--s-gold)]" />
              <span className="flex-1">Insights and Ask InBetween</span>
              <InfoTip>Themes for the next group classes, people to act on, returning corrections, the monthly brief, and Ask InBetween.</InfoTip>
            </li>
            <li className="flex items-start gap-3 text-[var(--s-text-2)]">
              <ShieldCheck size={15} aria-hidden className="mt-0.5 flex-none" />
              Cancel anytime before {dayMonth(end)}. We email you a reminder on {dayMonth(reminder)}.
            </li>
          </ul>
          <Button variant="gold" className="mt-2 w-full" iconAfter={<ArrowRight size={16} aria-hidden />} onClick={submit}>
            Start free trial
          </Button>
        </aside>
      </div>
    </>
  );
}
