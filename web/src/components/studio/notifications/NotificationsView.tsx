"use client";

// Notifications (DST-Notifications): filters with counts, Today / This week / Earlier,
// unread dots, Pro rows on Studio Free, and a read-only summary of email and phone settings.

import Link from "next/link";
import {
  Activity,
  Bell,
  CheckCheck,
  CreditCard,
  FileText,
  GraduationCap,
  Lock,
  Mail,
  PenLine,
  Smartphone,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import { useMemo, useState } from "react";
import { STUDIO_BASE } from "@/lib/studio/constants";
import { dayMonth } from "@/lib/studio/format";
import type { IsoDate, NotificationCategory, NotificationPrefs, StudioNotification } from "@/lib/studio/types";
import { Chip } from "../controls";
import { Button, ButtonLink, PageHeader, ProBadge } from "../ui";

type Filter = "all" | NotificationCategory;

const CATEGORY_LABEL: Record<NotificationCategory, string> = {
  students: "Students",
  coaches: "Coaches",
  competitions: "Competitions",
  studio: "Studio",
};

function iconFor(n: StudioNotification): LucideIcon {
  if (n.title.toLowerCase().includes("private")) return Lock;
  if (n.category === "competitions") return Trophy;
  if (n.category === "coaches") return Users;
  if (n.category === "studio") return n.title.toLowerCase().includes("recap") ? FileText : CreditCard;
  return n.title.toLowerCase().includes("practis") ? Activity : n.pro_only ? Users : GraduationCap;
}

const EMAIL_LABEL: Record<NotificationPrefs["email"][number]["id"], [string, string]> = {
  weekly_summary: ["Weekly summary", "Mondays at 08:00"],
  monthly_brief: ["Monthly brief", "On the 1st of each month"],
  follow_up: ["Students to follow up", "Weekly, with the next step for each"],
  class_notices: ["Class theme notices", "The day before each group class"],
};
const PHONE_LABEL: Record<NotificationPrefs["phone"][number]["id"], [string, string]> = {
  falls_behind: ["A student falls behind", "When readiness drops below 60%"],
  competition_reminders: ["Competition reminders", "7 days and 1 day before"],
  coach_changes: ["Coach changes", "Sharing, new students, invites"],
};

function when(at: IsoDate, asOf: IsoDate): string {
  const d = new Date(at);
  if (at.slice(0, 10) === asOf.slice(0, 10)) return `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`;
  const days = Math.round((Date.parse(asOf.slice(0, 10)) - Date.parse(at.slice(0, 10))) / 86_400_000);
  if (days < 7) return `${new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: "UTC" }).format(d)} ${dayMonth(at)}`;
  return dayMonth(at);
}

function group(at: IsoDate, asOf: IsoDate): "Today" | "This week" | "Earlier" {
  const days = Math.round((Date.parse(asOf.slice(0, 10)) - Date.parse(at.slice(0, 10))) / 86_400_000);
  return days <= 0 ? "Today" : days < 7 ? "This week" : "Earlier";
}

function OnOff({ on }: { on: boolean }) {
  return on ? (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-[var(--s-green)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--s-green)]" aria-hidden /> On
    </span>
  ) : (
    <span className="text-[13px] text-[var(--s-text-3)]">Off</span>
  );
}

export function NotificationsView({
  items,
  prefs,
  asOf,
  isPro,
}: {
  items: StudioNotification[];
  prefs: NotificationPrefs;
  asOf: IsoDate;
  isPro: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [read, setRead] = useState<Set<string>>(new Set(items.filter((n) => n.read).map((n) => n.id)));
  const unread = items.filter((n) => !read.has(n.id)).length;
  const shown = items.filter((n) => filter === "all" || n.category === filter);
  const groups = useMemo(() => {
    const out: { label: string; rows: StudioNotification[] }[] = [];
    for (const n of shown) {
      const g = group(n.created_at, asOf);
      const last = out[out.length - 1];
      if (last?.label === g) last.rows.push(n);
      else out.push({ label: g, rows: [n] });
    }
    return out;
  }, [shown, asOf]);

  return (
    <>
      <PageHeader
        title={
          <span className="flex flex-wrap items-baseline gap-x-4">
            Notifications
            <span className="text-[14px] font-normal text-[var(--s-text-3)]">
              {unread} unread · what changed in your studio in the last 30 days
            </span>
          </span>
        }
        actions={
          <Button variant="dark" icon={<CheckCheck size={17} aria-hidden />} disabled={unread === 0} onClick={() => setRead(new Set(items.map((n) => n.id)))}>
            Mark all as read
          </Button>
        }
      />

      <div className="grid items-start gap-4" style={{ gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
        <section className="s-card" style={{ padding: 20 }} aria-labelledby="nt-list">
          <span className="flex items-center gap-3">
            <span className="s-icon-badge">
              <Bell size={14} aria-hidden />
            </span>
            <h2 id="nt-list" className="s-card-title" style={{ fontSize: 15 }}>
              What needs your attention?
            </h2>
          </span>
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter notifications">
            <Chip pressed={filter === "all"} onClick={() => setFilter("all")} count={items.length}>
              All
            </Chip>
            {(Object.keys(CATEGORY_LABEL) as NotificationCategory[]).map((c) => (
              <Chip key={c} pressed={filter === c} onClick={() => setFilter(c)} count={items.filter((n) => n.category === c).length}>
                {CATEGORY_LABEL[c]}
              </Chip>
            ))}
          </div>

          {groups.map((g) => (
            <div key={g.label} className="mt-5">
              <p className="mb-1 text-[13px] text-[var(--s-text-3)]">{g.label}</p>
              <ul className="s-rows m-0 list-none p-0">
                {g.rows.map((n) => {
                  const Icon = iconFor(n);
                  const locked = n.pro_only && !isPro;
                  const isUnread = !read.has(n.id);
                  const inner = (
                    <>
                      <span
                        className="s-icon-badge s-icon-badge--lg"
                        style={locked ? { background: "rgba(240,194,74,0.18)", color: "var(--s-gold)", borderColor: "transparent" } : undefined}
                      >
                        <Icon size={15} aria-hidden />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="flex flex-wrap items-center gap-2 text-[14.5px] font-medium">
                          {n.title}
                          {locked ? <ProBadge /> : null}
                        </span>
                        <span className="text-[13px] text-[var(--s-text-3)]">{n.body}</span>
                      </span>
                      <span className="whitespace-nowrap text-[13px] text-[var(--s-text-3)]">{when(n.created_at, asOf)}</span>
                      <span className="w-2.5 flex-none" aria-hidden>
                        {isUnread ? <span className="block h-2 w-2 rounded-full bg-[var(--s-gold)]" /> : null}
                      </span>
                      {isUnread ? <span className="s-sr-only">Unread</span> : null}
                    </>
                  );
                  return (
                    <li key={n.id}>
                      {n.href ? (
                        <Link
                          href={locked ? `${STUDIO_BASE}/plans` : n.href}
                          className="-mx-3 flex items-center gap-3.5 rounded-[18px] px-3 py-3.5 hover:bg-white/[0.04]"
                          onClick={() => setRead((r) => new Set(r).add(n.id))}
                        >
                          {inner}
                        </Link>
                      ) : (
                        <div className="flex items-center gap-3.5 py-3.5">{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          {shown.length === 0 ? <p className="py-10 text-center text-[var(--s-text-3)]">Nothing here in the last 30 days.</p> : null}
        </section>

        <div className="flex flex-col gap-4">
          <section className="s-card" style={{ padding: 20 }} aria-labelledby="nt-email">
            <span className="flex items-center gap-3">
              <span className="s-icon-badge">
                <Mail size={14} aria-hidden />
              </span>
              <h2 id="nt-email" className="s-card-title" style={{ fontSize: 15 }}>
                What do you get by email?
              </h2>
            </span>
            <p className="mt-4 text-[13px] text-[var(--s-text-3)]">Sent to {prefs.email_to}</p>
            <ul className="s-rows m-0 mt-2 list-none p-0">
              {prefs.email
                .filter((e) => e.id !== "class_notices")
                .map((e) => (
                  <li key={e.id} className="flex items-start justify-between gap-3 py-3">
                    <span>
                      <span className="flex items-center gap-2 text-[14.5px] font-medium">
                        {EMAIL_LABEL[e.id][0]} {e.pro && !isPro ? <ProBadge /> : null}
                      </span>
                      <span className="text-[13px] text-[var(--s-text-3)]">{EMAIL_LABEL[e.id][1]}</span>
                    </span>
                    <OnOff on={e.on && (!e.pro || isPro)} />
                  </li>
                ))}
            </ul>
            <ButtonLink href={`${STUDIO_BASE}/settings#notifications`} variant="outline" className="mt-3 w-full" icon={<PenLine size={15} aria-hidden />}>
              Edit in Settings
            </ButtonLink>
          </section>

          <section className="s-card" style={{ padding: 20 }} aria-labelledby="nt-phone">
            <span className="flex items-center gap-3">
              <span className="s-icon-badge">
                <Smartphone size={14} aria-hidden />
              </span>
              <h2 id="nt-phone" className="s-card-title" style={{ fontSize: 15 }}>
                On your phone
              </h2>
            </span>
            <p className="mt-4 text-[13px] text-[var(--s-text-3)]">
              Push from the InBetween app, quiet {prefs.quiet_hours.from}–{prefs.quiet_hours.to}
            </p>
            <ul className="s-rows m-0 mt-2 list-none p-0">
              {prefs.phone.map((p) => (
                <li key={p.id} className="flex items-start justify-between gap-3 py-3">
                  <span>
                    <span className="block text-[14.5px] font-medium">{PHONE_LABEL[p.id][0]}</span>
                    <span className="text-[13px] text-[var(--s-text-3)]">{PHONE_LABEL[p.id][1]}</span>
                  </span>
                  <OnOff on={p.on} />
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
