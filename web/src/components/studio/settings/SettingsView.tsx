"use client";

// Settings (DST-Settings). Everything is local: Save and the other actions only show
// the demo toast (see studioActions).

import { ArrowRight, Bell, Copy, CreditCard, Gift, Plus, Send, Shield, Store, Trash2, TriangleAlert, Upload, Users, type LucideIcon } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { showToast, studioActions } from "@/lib/studio/actions";
import { CLASS_TAG_OPTIONS, PRICES, STUDIO_BASE, STYLE_LABEL } from "@/lib/studio/constants";
import { coachStyleLine, studioShortName } from "@/lib/studio/format";
import type { CoachRow, NotificationPrefs, PlanState, Studio } from "@/lib/studio/types";
import { CheckPill, InfoTip, Switch } from "../controls";
import { Avatar, Button, ButtonLink, PageHeader, ProBadge, SharingTag } from "../ui";

const SECTIONS: { id: string; label: string; icon: LucideIcon; danger?: boolean }[] = [
  { id: "profile", label: "Studio profile", icon: Store },
  { id: "team", label: "Team", icon: Users },
  { id: "privacy", label: "Coaches & privacy", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "danger", label: "Danger zone", icon: TriangleAlert, danger: true },
];

const EMAIL_ROWS: Record<NotificationPrefs["email"][number]["id"], { title: string; detail: string }> = {
  weekly_summary: { title: "Weekly summary", detail: "Mondays, 08:00" },
  monthly_brief: { title: "Monthly brief", detail: "On the 1st of each month" },
  follow_up: { title: "Students to follow up", detail: "Weekly, with the next step for each" },
  class_notices: { title: "Class theme notices to students", detail: "Sent the day before each group class to students who work on its theme." },
};

function Section({
  id,
  icon: Icon,
  title,
  sub,
  info,
  danger,
  children,
}: {
  id: string;
  icon: LucideIcon;
  title: string;
  sub?: string;
  info?: string;
  danger?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="s-card scroll-mt-4 overflow-hidden"
      style={{ padding: 0, borderColor: danger ? "var(--s-red-line)" : undefined }}
      aria-labelledby={`${id}-title`}
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-white/10 px-5 py-4">
        <span className="s-icon-badge" style={danger ? { color: "var(--s-red)" } : undefined}>
          <Icon size={14} aria-hidden />
        </span>
        <h2 id={`${id}-title`} className="s-card-title" style={{ fontSize: 15, color: danger ? "var(--s-red)" : undefined }}>
          {title}
        </h2>
        {sub ? <span className="text-[13px] text-[var(--s-text-3)]">{sub}</span> : null}
        {info ? <InfoTip>{info}</InfoTip> : null}
      </div>
      {children}
    </section>
  );
}

function Row({ label, hint, children, htmlFor }: { label: string; hint?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="grid items-center gap-4 border-b border-white/[0.07] px-5 py-3.5 last:border-b-0" style={{ gridTemplateColumns: "232px minmax(0,1fr)" }}>
      <div>
        {htmlFor ? (
          <label htmlFor={htmlFor} className="text-[14px] font-medium">
            {label}
          </label>
        ) : (
          <span className="text-[14px] font-medium">{label}</span>
        )}
        {hint ? <p className="text-[12.5px] text-[var(--s-text-3)]">{hint}</p> : null}
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export function SettingsView({
  studio,
  plan,
  coaches,
  prefs,
}: {
  studio: Studio;
  plan: PlanState;
  coaches: CoachRow[];
  prefs: NotificationPrefs;
}) {
  const isPro = plan.tier === "studio_pro";
  const initial = {
    name: studio.name,
    address: studio.address,
    city: studio.city,
    tags: studio.class_tags,
    spend: studio.avg_spend_per_student_gbp === null ? "" : String(studio.avg_spend_per_student_gbp),
    price: studio.group_class_price_gbp == null ? "" : String(studio.group_class_price_gbp),
  };
  const [form, setForm] = useState(initial);
  const [spendError, setSpendError] = useState<string | null>(null);
  const [email, setEmail] = useState(prefs.email);
  const [active, setActive] = useState("profile");
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  // Highlight the section in view in the sub-menu.
  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const top = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (top) setActive(top.target.id);
      },
      { rootMargin: "-10% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  const sharing = coaches.filter((c) => c.sharing === "shares_details").length;
  const save = () => {
    const n = Number(form.spend);
    if (form.spend !== "" && (!Number.isFinite(n) || n <= 0)) {
      setSpendError("Enter an amount in pounds, for example 190.");
      return;
    }
    const p = Number(form.price);
    if (form.price !== "" && (!Number.isFinite(p) || p <= 0 || p > 1000)) {
      setSpendError("Enter a group class price in pounds, for example 12.");
      return;
    }
    setSpendError(null);
    studioActions.saveSettings("profile", {
      name: form.name,
      address: form.address,
      city: form.city,
      class_tags: form.tags,
      avg_spend_per_student_gbp: form.spend === "" ? null : n,
      group_class_price_gbp: form.price === "" ? null : p,
    });
  };

  return (
    <>
      <PageHeader
        title="Settings"
        sub="Your studio profile, who can open this dashboard, and what you get by email."
        actions={
          <ButtonLink href={`${STUDIO_BASE}/plans`} variant="dark" icon={<CreditCard size={16} aria-hidden />} iconAfter={<ArrowRight size={15} aria-hidden />}>
            Plan: {isPro ? "Studio Pro" : "Studio Free"}
          </ButtonLink>
        }
      />

      <div className="grid items-start gap-4" style={{ gridTemplateColumns: "218px minmax(0,1fr)" }}>
        <nav aria-label="Settings sections" className="sticky top-0 rounded-[28px] border border-[var(--s-border)] p-2" style={{ background: "var(--s-side-bg)" }}>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "location" : undefined}
                  className="flex min-h-10 items-center gap-2.5 rounded-[20px] px-3 text-[14px] hover:bg-white/[0.05] aria-[current=location]:bg-black/40 aria-[current=location]:font-medium aria-[current=location]:text-white"
                  style={{ color: s.danger ? "var(--s-red)" : "var(--s-text-2)" }}
                  onClick={() => setActive(s.id)}
                >
                  <s.icon size={15} aria-hidden />
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex min-w-0 flex-col gap-4">
          <Section id="profile" icon={Store} title="Studio profile" sub={`How ${studioShortName(studio.name)} appears in the app`}>
            <Row label="Studio name" htmlFor="set-name">
              <input id="set-name" className="s-input max-w-[440px]" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </Row>
            <Row label="Address" htmlFor="set-address">
              <div className="flex max-w-[440px] gap-2">
                <input id="set-address" className="s-input flex-[2]" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                <input aria-label="City" className="s-input flex-1" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
            </Row>
            <Row label="Dance styles">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Dance styles">
                {CLASS_TAG_OPTIONS.map((t) => (
                  <CheckPill
                    key={t}
                    checked={form.tags.includes(t)}
                    onChange={(on) => setForm({ ...form, tags: on ? [...form.tags, t] : form.tags.filter((x) => x !== t) })}
                  >
                    {t}
                  </CheckPill>
                ))}
              </div>
            </Row>
            <Row label="Logo">
              <div className="flex items-center gap-3">
                <Avatar name={studio.name} size={40} studio />
                <Button variant="outline" size="sm" icon={<Upload size={14} aria-hidden />} onClick={() => showToast("Demo: nothing was sent")}>
                  Upload logo
                </Button>
                <InfoTip>Square image, at least 256 × 256 px. Shown to coaches and students in the app.</InfoTip>
              </div>
            </Row>
            <Row label="Studio code">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex min-h-10 items-center rounded-[14px] border border-[var(--s-border)] bg-black/30 px-4 font-semibold tracking-[0.08em]">{studio.code}</span>
                <Button
                  variant="outline"
                  size="sm"
                  icon={<Copy size={14} aria-hidden />}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(studio.code);
                      showToast("Studio code copied");
                    } catch {
                      showToast(`Studio code: ${studio.code}`);
                    }
                  }}
                >
                  Copy code
                </Button>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--s-gold-line)] px-2.5 py-1 text-[12.5px] text-[var(--s-gold)]">
                  <Gift size={13} aria-hidden /> {PRICES.coach_trial_days_via_studio}-day coach trial
                </span>
              </div>
            </Row>
            <div id="spend" className="scroll-mt-24">
              <Row label="Average spend per student" hint="Used for the £ figures in Insights." htmlFor="set-spend">
                <div className="flex flex-col gap-1">
                  <span className="s-input-wrap max-w-[160px]">
                    <span className="pointer-events-none absolute left-3.5 text-[var(--s-text-3)]">£</span>
                    <input
                      id="set-spend"
                      inputMode="decimal"
                      className="s-input"
                      style={{ paddingLeft: 30 }}
                      placeholder="Not set"
                      value={form.spend}
                      onChange={(e) => setForm({ ...form, spend: e.target.value })}
                      aria-invalid={spendError ? true : undefined}
                      aria-describedby={spendError ? "spend-err" : undefined}
                    />
                  </span>
                  {spendError ? (
                    <span id="spend-err" className="s-field-error">
                      {spendError}
                    </span>
                  ) : null}
                </div>
              </Row>
              <Row label="Group class price" hint="What one group class costs a student. Used for the class idea in Insights." htmlFor="set-price">
                <span className="s-input-wrap max-w-[160px]">
                  <span className="pointer-events-none absolute left-3.5 text-[var(--s-text-3)]">£</span>
                  <input
                    id="set-price"
                    inputMode="decimal"
                    className="s-input"
                    style={{ paddingLeft: 30 }}
                    placeholder="Not set"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </span>
              </Row>
            </div>
            <div className="flex justify-end gap-2 px-5 py-3.5">
              <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => setForm(initial)}>
                Cancel
              </Button>
              <Button variant="white" size="sm" onClick={save}>
                Save changes
              </Button>
            </div>
          </Section>

          <Section id="team" icon={Users} title="Team" sub="Who can open this dashboard" info="Admins see the same dashboard as you. Coaches never open it: they have their own.">
            <ul className="m-0 list-none p-0">
              {[studio.owner, ...(studio.manager ? [studio.manager] : [])].map((m) => (
                <li key={m.id} className="flex items-center gap-3 border-b border-white/[0.07] px-5 py-3">
                  <Avatar name={m.full_name} size={36} me={m.role === "owner"} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-medium">{m.full_name}</span>
                    <span className="s-truncate block text-[13px] text-[var(--s-text-3)]">
                      {m.role === "owner" ? "Owner" : "Manager"} · {m.email}
                    </span>
                  </span>
                  {m.role === "owner" ? null : (
                    <Button variant="ghost" size="sm" onClick={() => showToast("Demo: nothing was sent")}>
                      Remove
                    </Button>
                  )}
                </li>
              ))}
            </ul>
            <div className="px-5 py-4">
              <Button variant="outline" size="sm" icon={<Plus size={15} aria-hidden />} onClick={() => showToast("Demo: nothing was sent")}>
                Add admin
              </Button>
            </div>
          </Section>

          <Section
            id="privacy"
            icon={Shield}
            title="Coaches & privacy"
            sub={`${sharing} of ${coaches.length} coaches share lesson details`}
            info="Each coach decides in their own app. The studio can ask once; a private coach shows as counts only."
          >
            <ul className="m-0 list-none p-0">
              {coaches.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center gap-3 border-b border-white/[0.07] px-5 py-3 last:border-b-0">
                  <Avatar name={c.full_name} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-medium">{c.full_name}</span>
                    <span className="text-[13px] text-[var(--s-text-3)]">
                      {coachStyleLine(
                        c.styles.map((s) => STYLE_LABEL[s]),
                        c.focus_group,
                      )}{" "}
                      · {c.student_count} students
                    </span>
                  </span>
                  <SharingTag sharing={c.sharing} />
                  {c.sharing === "private" ? (
                    <Button variant="outline" size="sm" icon={<Send size={14} aria-hidden />} onClick={() => studioActions.requestCoachSharing(c.id)}>
                      Request details
                    </Button>
                  ) : null}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="notifications" icon={Bell} title="Notifications" sub="Emails to you and your managers" info={`Sent to ${prefs.email_to}. Phone notifications are set in the InBetween app.`}>
            <ul className="m-0 list-none p-0">
              {email.map((e) => {
                const row = EMAIL_ROWS[e.id];
                const pending = e.pro && !isPro;
                return (
                  <li key={e.id} className="flex items-center gap-4 border-b border-white/[0.07] px-5 py-3.5 last:border-b-0">
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <span className="text-[14.5px] font-medium">{row.title}</span>
                        {pending ? <ProBadge /> : null}
                        <span className="text-[13px] text-[var(--s-text-3)]">
                          {pending && e.id !== "class_notices" ? "Starts once Pro is on" : e.id === "class_notices" ? "" : row.detail}
                        </span>
                      </span>
                      {e.id === "class_notices" ? (
                        <span className="block text-[13px] text-[var(--s-text-3)]">
                          {pending ? "Once Pro is on, sent" : "Sent"} the day before each group class to students who work on its theme.
                        </span>
                      ) : null}
                    </span>
                    <Switch label={row.title} checked={e.on} onChange={(on) => setEmail(email.map((x) => (x.id === e.id ? { ...x, on } : x)))} />
                    <span className="w-7 text-[13px] text-[var(--s-text-3)]" aria-hidden>
                      {e.on ? "On" : "Off"}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Section>

          <Section id="danger" icon={TriangleAlert} title="Danger zone" sub="Coaches and students keep their data either way" danger>
            <div className="flex items-center justify-between gap-4 border-b border-white/[0.07] px-5 py-3.5">
              <span className="text-[14.5px] font-medium">Leave this studio</span>
              <Button variant="outline" size="sm" onClick={() => studioActions.transferOwnership()}>
                Transfer ownership
              </Button>
            </div>
            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
              <span className="text-[14.5px] font-medium">Close {studioShortName(studio.name)} on InBetween</span>
              <span className="flex items-center gap-3">
                <InfoTip>Closes the studio dashboard. Coaches and students keep their own accounts and data.</InfoTip>
                <Button variant="danger" size="sm" icon={<Trash2 size={14} aria-hidden />} onClick={() => studioActions.closeStudio()}>
                  Close studio
                </Button>
              </span>
            </div>
          </Section>
        </div>
      </div>
    </>
  );
}
