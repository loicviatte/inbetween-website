// Static building blocks of the studio dashboard (no client JS).
// Interactive controls live in controls.tsx, overlays in Modal/Popover/Toast.

import Link from "next/link";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  Lock,
  Share2,
  type LucideIcon,
} from "lucide-react";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { READINESS, READINESS_LABEL, readinessStatus } from "@/lib/studio/constants";
import { formatNumber, initials } from "@/lib/studio/format";
import type { ReadinessStatus, SharingMode } from "@/lib/studio/types";
import { InfoTip } from "./controls";

function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}
export { cx };

// ---------------------------------------------------------------- page header

export function PageHeader({
  title,
  sub,
  actions,
}: {
  title: ReactNode;
  sub?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="s-head">
      <div>
        <h1 className="s-page-title">{title}</h1>
        {sub ? <p className="s-page-sub">{sub}</p> : null}
      </div>
      {actions ? <div className="s-head-actions">{actions}</div> : null}
    </header>
  );
}

// ---------------------------------------------------------------- card

export function Card({
  title,
  sub,
  info,
  action,
  children,
  className,
  tight,
  as: Tag = "section",
  labelledBy,
}: {
  title?: ReactNode;
  sub?: ReactNode;
  info?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  tight?: boolean;
  as?: "section" | "div" | "article";
  labelledBy?: string;
}) {
  return (
    <Tag className={cx("s-card", tight && "s-card--tight", className)} aria-labelledby={labelledBy}>
      {title || action ? (
        <div className="s-card-head">
          <div>
            {title ? (
              <h2 className="s-card-title flex items-center gap-1.5" id={labelledBy}>
                <span>{title}</span>
                {info ? <InfoTip>{info}</InfoTip> : null}
              </h2>
            ) : null}
            {sub ? <p className="s-sub mt-1">{sub}</p> : null}
          </div>
          {action ? <div className="flex flex-none flex-wrap items-center gap-2">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </Tag>
  );
}

export function Block({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx("s-block", className)}>{children}</div>;
}

// ---------------------------------------------------------------- KPI

export interface KpiDelta {
  value: number;
  /** e.g. " pts", "" */
  suffix?: string;
  /** e.g. "vs September" */
  label: string;
  /** Default: up is good. */
  goodWhen?: "up" | "down";
}

export function Delta({ delta }: { delta: KpiDelta }) {
  const { value, suffix = "", label, goodWhen = "up" } = delta;
  const dir = value > 0 ? "up" : value < 0 ? "down" : "flat";
  const good = dir === "flat" ? null : dir === goodWhen;
  const cls = good === null ? "s-delta--flat" : good ? "s-delta--up" : "s-delta--down";
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      <span className={cx("s-delta", cls)}>
        {dir === "up" ? <ArrowUpRight size={14} aria-hidden /> : null}
        {dir === "down" ? <ArrowDownRight size={14} aria-hidden /> : null}
        {sign}
        {formatNumber(Math.abs(value))}
        {suffix}
      </span>
      <span>{label}</span>
    </span>
  );
}

/**
 * "↑ 12" in a small rounded chip. Neutral on the Overview; good/bad tint on Coaches.
 * Zero or null renders nothing: no arrow without a change.
 */
export function DeltaChip({
  value,
  suffix = "",
  tone = "neutral",
}: {
  value: number | null;
  suffix?: string;
  tone?: "neutral" | "signed";
}) {
  if (value === null || value === 0) return null;
  const up = value > 0;
  const cls = tone === "signed" ? (up ? "s-delta-chip s-delta-chip--good" : "s-delta-chip s-delta-chip--bad") : "s-delta-chip";
  return (
    <span className={cls}>
      {up ? <ArrowUp size={11} strokeWidth={2.6} aria-hidden /> : <ArrowDown size={11} strokeWidth={2.6} aria-hidden />}
      <span className="s-sr-only">{up ? "up" : "down"} </span>
      {formatNumber(Math.abs(value))}
      {suffix}
    </span>
  );
}

/** The small ↗ circle in a card corner (the whole card is the link). */
export function CornerArrow() {
  return (
    <span className="s-corner" aria-hidden>
      <ArrowUpRight size={13} strokeWidth={2.4} />
    </span>
  );
}

/** Segmented progress bar: each value 0–1 fills one segment. */
export function SegBar({ parts, label }: { parts: number[]; label: string }) {
  return (
    <span className="s-segbar" role="img" aria-label={label}>
      {parts.map((p, i) => (
        <span key={i}>
          <span style={{ width: `${Math.max(0, Math.min(1, p)) * 100}%` }} />
        </span>
      ))}
    </span>
  );
}

/** The Ask InBetween orb. */
export function Orb({ size = 72 }: { size?: number }) {
  return <span className="s-orb" style={{ width: size, height: size }} aria-hidden />;
}

/**
 * KPI card (DST-Coaches, DST-Students…): icon badge, white title, ↗ link, big Michroma
 * number with a small Outfit unit, and a foot line with an optional delta chip.
 */
export function KpiCard({
  icon: Icon,
  label,
  info,
  value,
  unit,
  hero,
  delta,
  foot,
  pro,
  href,
  hrefLabel,
  className,
}: {
  icon?: LucideIcon;
  label: ReactNode;
  info?: ReactNode;
  /** null shows "—" (no data yet). */
  value: number | string | null;
  /** Small Outfit text after the number: "%", "of 62", "days ago"… */
  unit?: ReactNode;
  hero?: boolean;
  /** null, undefined or 0: no chip, no arrow. */
  delta?: KpiDelta | null;
  foot?: ReactNode;
  pro?: boolean;
  /** Adds the ↗ link in the corner. */
  href?: string;
  hrefLabel?: string;
  className?: string;
}) {
  const shown = value === null ? "—" : typeof value === "number" ? formatNumber(value) : value;
  return (
    <div className={cx("s-card s-kpi", className)}>
      <div className="s-kpi-label">
        {Icon ? (
          <span className="s-icon-badge">
            <Icon size={14} aria-hidden />
          </span>
        ) : null}
        <span className="s-kpi-title">{label}</span>
        {info ? <InfoTip>{info}</InfoTip> : null}
        {pro ? <ProBadge /> : null}
        {href ? (
          <Link href={href} className="s-kpi-link" aria-label={hrefLabel ?? `Open ${typeof label === "string" ? label : ""}`}>
            <ArrowUpRight size={13} strokeWidth={2.2} aria-hidden />
          </Link>
        ) : null}
      </div>
      <div className={cx("s-kpi-value", hero && "s-kpi-value--hero")}>
        <span className="s-num" style={{ "--n": String(shown ?? "").length || 1 } as CSSProperties}>{shown}</span>
        {unit && value !== null ? <span className="s-unit">{unit}</span> : null}
      </div>
      {(delta && delta.value !== 0) || foot ? (
        <div className="s-kpi-foot">
          {delta && delta.value !== 0 ? (
            <>
              <DeltaChip value={delta.value} suffix={delta.suffix} tone="signed" />
              <span>{delta.label}</span>
            </>
          ) : null}
          {foot}
        </div>
      ) : null}
    </div>
  );
}

/** "‹ Coaches / Marco Bellini" */
export function Breadcrumb({ parent, href, current }: { parent: string; href: string; current: string }) {
  return (
    <nav aria-label="Breadcrumb" className="s-crumb">
      <Link href={href} className="s-crumb-link">
        <ChevronLeft size={14} aria-hidden />
        {parent}
      </Link>
      <span aria-hidden>/</span>
      <span aria-current="page" className="s-crumb-current s-truncate">
        {current}
      </span>
    </nav>
  );
}

/** Header of a coach or student page: avatar, name, a line of facts, actions. */
export function DetailHeader({
  name,
  facts,
  actions,
}: {
  name: string;
  facts: ReactNode[];
  actions?: ReactNode;
}) {
  return (
    <header className="s-head" style={{ alignItems: "center" }}>
      <div className="flex min-w-0 items-center gap-4">
        <Avatar name={name} size={56} />
        <div className="min-w-0">
          <h1 className="s-page-title">{name}</h1>
          <p className="s-detail-facts">
            {facts.map((f, i) => (
              <span key={i} className="inline-flex items-center gap-1.5">
                {i > 0 ? (
                  <span aria-hidden className="mr-2 text-[var(--s-text-4)]">
                    ·
                  </span>
                ) : null}
                {f}
              </span>
            ))}
          </p>
        </div>
      </div>
      {actions ? <div className="s-head-actions">{actions}</div> : null}
    </header>
  );
}

/** "All competitions →" style link. */
export function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="s-link">
      {children}
      <ArrowRight size={14} aria-hidden />
    </Link>
  );
}

// ---------------------------------------------------------------- buttons

export type ButtonVariant = "gold" | "white" | "dark" | "outline" | "gold-outline" | "ghost" | "danger";

type ButtonOwnProps = {
  variant?: ButtonVariant;
  size?: "md" | "sm";
  icon?: ReactNode;
  iconAfter?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function Button({
  variant = "dark",
  size = "md",
  icon,
  iconAfter,
  className,
  children,
  type = "button",
  ...rest
}: ButtonOwnProps & Omit<ComponentProps<"button">, "className" | "children">) {
  return (
    <button type={type} className={cx("s-btn", `s-btn--${variant}`, size === "sm" && "s-btn--sm", className)} {...rest}>
      {icon}
      {children}
      {iconAfter}
    </button>
  );
}

export function ButtonLink({
  variant = "dark",
  size = "md",
  icon,
  iconAfter,
  className,
  children,
  href,
  ...rest
}: ButtonOwnProps & Omit<ComponentProps<typeof Link>, "className" | "children">) {
  return (
    <Link href={href} className={cx("s-btn", `s-btn--${variant}`, size === "sm" && "s-btn--sm", className)} {...rest}>
      {icon}
      {children}
      {iconAfter}
    </Link>
  );
}

export function IconButton({
  label,
  children,
  size = "md",
  flat,
  className,
  ...rest
}: {
  label: string;
  children: ReactNode;
  size?: "md" | "sm";
  flat?: boolean;
  className?: string;
} & Omit<ComponentProps<"button">, "className" | "children" | "aria-label">) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx("s-iconbtn", size === "sm" && "s-iconbtn--sm", flat && "s-iconbtn--flat", className)}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------- pills

export function Pill({
  tone,
  children,
  icon,
  className,
}: {
  /** Neutral by default. Statuses and sharing have their own components. */
  tone?: "warn" | "danger";
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span className={cx("s-pill", tone && `s-pill--${tone}`, className)}>
      {icon}
      {children}
    </span>
  );
}

/**
 * A word with a dot, no frame (DST-Kit "Quiet line").
 * ok: white dot · mid: hollow ring · bad: red, the only red · neutral: grey dot.
 */
export function Signal({
  tone = "neutral",
  children,
}: {
  /** accent: gold, for set-up "In progress". idle: hollow grey, "Not started". */
  tone?: "ok" | "mid" | "bad" | "neutral" | "accent" | "idle";
  children: ReactNode;
}) {
  return (
    <span className={cx("s-status", `s-status--${tone}`)}>
      <span className="s-status-dot" aria-hidden />
      {children}
    </span>
  );
}

const STATUS_TONE: Record<ReadinessStatus, "ok" | "mid" | "bad"> = { ready: "ok", on_track: "mid", behind: "bad" };

/** Readiness status: Ready, On track, Behind. */
export function StatusPill({ status }: { status: ReadinessStatus }) {
  return <Signal tone={STATUS_TONE[status]}>{READINESS_LABEL[status]}</Signal>;
}

/** Whether a coach shares lesson details: icon and grey text, no frame. */
export function SharingTag({ sharing }: { sharing: SharingMode }) {
  return (
    <span className="s-sharing">
      {sharing === "shares_details" ? <Share2 size={15} aria-hidden /> : <Lock size={15} aria-hidden />}
      {sharing === "shares_details" ? "Shares details" : "Private"}
    </span>
  );
}

/**
 * "PRO" in spaced gold small caps, no frame. locked: with a padlock.
 * framed: the outlined version, used only in the sidebar.
 */
export function ProBadge({ className, framed, locked }: { className?: string; framed?: boolean; locked?: boolean }) {
  return (
    <span className={cx(framed ? "s-pro s-pro--framed" : "s-pro", className)} aria-label="Pro">
      {locked ? <Lock size={12} aria-hidden /> : null}
      Pro
    </span>
  );
}

// ---------------------------------------------------------------- readiness

/**
 * Readiness as a 2 px gold line with a mark at the Behind threshold (60 %).
 * Below the threshold the line turns red.
 */
export function ReadinessBar({ value, showStatus, compact }: { value: number | null; showStatus?: boolean; compact?: boolean }) {
  // No released lesson to work on yet: nothing to measure.
  if (value === null) return <span className="s-muted text-[13px]">No lesson yet</span>;
  const status = readinessStatus(value);
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <span className={cx("s-ready", status === "behind" && "s-ready--behind", compact && "s-ready--compact")}>
      <span className="s-ready-line" aria-hidden>
        <span className="s-ready-fill" style={{ width: `${clamped}%` }} />
        <span className="s-ready-mark" style={{ left: `${READINESS.on_track_min}%` }} />
      </span>
      <span className="s-ready-value tabular-nums">{value}%</span>
      {showStatus && status === "behind" ? (
        <StatusPill status="behind" />
      ) : (
        <span className="s-sr-only">{READINESS_LABEL[status]}</span>
      )}
    </span>
  );
}

// ---------------------------------------------------------------- avatar

/**
 * One dark tone with white initials for everyone.
 * me: the signed-in user, the only gold avatar.
 * name null: a private person, a dashed circle with a lock, never initials.
 */
export function Avatar({
  name,
  size = 36,
  me,
  studio,
}: {
  name: string | null;
  size?: number;
  me?: boolean;
  /** A studio: initials from its first two words ("Kingsway Dance Academy" → KD). */
  studio?: boolean;
}) {
  const style = { width: size, height: size, fontSize: Math.round(size * 0.32) };
  if (name === null) {
    return (
      <span className="s-avatar s-avatar--private" style={style} aria-hidden>
        <Lock size={Math.round(size * 0.39)} />
      </span>
    );
  }
  return (
    <span className={cx("s-avatar", me && "s-avatar--me")} style={style} aria-hidden>
      {studio ? initials(name.trim().split(/\s+/).slice(0, 2).join(" ")) : initials(name)}
    </span>
  );
}

// ---------------------------------------------------------------- empty, skeleton, accordion

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon?: ReactNode;
  title: ReactNode;
  body?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="s-empty">
      {icon ? <span className="s-empty-icon">{icon}</span> : null}
      <p className="text-[15px] font-medium text-white">{title}</p>
      {body ? <p className="s-sub max-w-[42ch]">{body}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Skeleton({ w = "100%", h = 14, r, className }: { w?: number | string; h?: number | string; r?: number; className?: string }) {
  return <span className={cx("s-skel", className)} style={{ width: w, height: h, borderRadius: r }} aria-hidden />;
}

export function Accordion({
  items,
}: {
  items: { id: string; question: ReactNode; answer: ReactNode; open?: boolean }[];
}) {
  return (
    <div>
      {items.map((it) => (
        <details key={it.id} className="s-acc" open={it.open}>
          <summary>
            <span>{it.question}</span>
            <ChevronDown size={18} aria-hidden />
          </summary>
          <div className="s-acc-body">{it.answer}</div>
        </details>
      ))}
    </div>
  );
}
