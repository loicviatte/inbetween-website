"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartLine,
  CircleHelp,
  CreditCard,
  GraduationCap,
  LayoutGrid,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sparkles,
  Trophy,
  Users,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import { studioActions } from "@/lib/studio/actions";
import { PRICES, STUDIO_BASE } from "@/lib/studio/constants";
import { formatMoney, studioShortName } from "@/lib/studio/format";
import type { PlanState, Studio } from "@/lib/studio/types";
import { Avatar, ButtonLink, ProBadge } from "../ui";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  pro?: boolean;
}

const MAIN: NavItem[] = [
  { href: "", label: "Overview", icon: LayoutGrid },
  { href: "/coaches", label: "Coaches", icon: Users },
  { href: "/students", label: "Students", icon: GraduationCap },
  { href: "/insights", label: "Insights", icon: ChartLine, pro: true },
  { href: "/competitions", label: "Competitions", icon: Trophy },
  { href: "/ask", label: "Ask InBetween", icon: WandSparkles, pro: true },
];

const OTHER: NavItem[] = [
  { href: "/plans", label: "Plans & billing", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
];


export function Sidebar({
  plan,
  studio,
  showStudio,
  collapsed,
  onToggle,
  onHelp,
}: {
  plan: PlanState;
  studio: Studio;
  /** Show the studio's name at the top (when there is no top bar). */
  showStudio: boolean;
  collapsed: boolean;
  onToggle: () => void;
  onHelp: () => void;
}) {
  const pathname = usePathname();
  const isPro = plan.tier === "studio_pro";

  const isActive = (href: string) => {
    const full = STUDIO_BASE + href;
    return href === "" ? pathname === STUDIO_BASE : pathname === full || pathname.startsWith(full + "/");
  };

  const link = (it: NavItem) => {
    const Icon = it.icon;
    const locked = it.pro && !isPro;
    return (
      <li key={it.label}>
        <Link
          href={STUDIO_BASE + it.href}
          className="s-nav"
          aria-current={isActive(it.href) ? "page" : undefined}
          aria-label={locked ? `${it.label}, Pro` : collapsed ? it.label : undefined}
          title={collapsed ? it.label : undefined}
        >
          <Icon size={18} strokeWidth={1.7} aria-hidden />
          <span className="s-nav-label">{it.label}</span>
          {locked ? <ProBadge framed /> : null}
        </Link>
      </li>
    );
  };

  const railButton = (
    <button
      type="button"
      className="s-rail-btn"
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      aria-expanded={!collapsed}
      title="Collapse or expand the sidebar"
      onClick={onToggle}
    >
      {collapsed ? <PanelLeftOpen size={16} aria-hidden /> : <PanelLeftClose size={16} aria-hidden />}
    </button>
  );

  return (
    <aside className="s-side" aria-label="Studio navigation">
      {showStudio ? (
        <div className="s-side-head" style={{ minHeight: 44, marginBottom: 6 }}>
          <span className="s-side-studio">
            <Avatar name={studio.name} size={40} studio />
            <span className="s-side-studio-name s-truncate">{studioShortName(studio.name)}</span>
          </span>
          {collapsed ? null : railButton}
        </div>
      ) : null}

      <nav aria-label="Main">
        <div className="s-side-head">
          <p className="s-side-label" style={{ padding: 0 }}>
            Main
          </p>
          {showStudio && !collapsed ? null : railButton}
        </div>
        <ul className="s-side-nav mt-1.5">{MAIN.map(link)}</ul>
      </nav>

      <div className="s-side-sep" aria-hidden />

      <nav aria-label="Other">
        <p className="s-side-label">Other</p>
        <ul className="s-side-nav">
          {OTHER.map(link)}
          <li>
            <button
              type="button"
              className="s-nav"
              onClick={onHelp}
              aria-label={collapsed ? "Help" : undefined}
              title={collapsed ? "Help" : undefined}
            >
              <CircleHelp size={18} strokeWidth={1.7} aria-hidden />
              <span className="s-nav-label">Help</span>
            </button>
          </li>
          <li>
            <button
              type="button"
              className="s-nav"
              onClick={() => studioActions.logOut()}
              aria-label={collapsed ? "Log out" : undefined}
              title={collapsed ? "Log out" : undefined}
            >
              <LogOut size={18} strokeWidth={1.7} aria-hidden />
              <span className="s-nav-label">Log out</span>
            </button>
          </li>
        </ul>
      </nav>

      <div className="s-side-foot">
        {isPro ? (
          <Link
            href={`${STUDIO_BASE}/plans`}
            className="s-side-trial flex-row items-center"
            aria-label={`Studio Pro${plan.trial_days_left !== null ? `, trial, ${plan.trial_days_left} days left` : ""}. Plans and billing`}
          >
            <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-[10px] bg-[var(--s-gold)] text-[var(--s-on-gold)]">
              <Sparkles size={16} aria-hidden />
            </span>
            <span className="s-side-trial-text flex flex-col leading-tight">
              <span className="text-[14px] font-medium text-white">Studio Pro</span>
              {plan.trial_days_left !== null ? <span className="text-[12.5px]">trial, {plan.trial_days_left} days left</span> : null}
            </span>
          </Link>
        ) : (
          <>
            <p className="s-side-note">
              You are on Studio Free. Pro is {formatMoney(PRICES.studio_pro_monthly)}/month after a{" "}
              {PRICES.studio_pro_trial_days}-day trial.
            </p>
            <ButtonLink
              href={`${STUDIO_BASE}/plans`}
              variant="gold-outline"
              className="s-side-cta"
              icon={<Sparkles size={16} aria-hidden />}
              aria-label="Unlock Pro"
            >
              <span className="s-side-cta-text">Unlock Pro</span>
            </ButtonLink>
          </>
        )}
      </div>
    </aside>
  );
}
