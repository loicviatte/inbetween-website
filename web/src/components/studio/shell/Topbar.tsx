"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, CalendarDays, ChevronDown, CircleHelp, RotateCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { STUDIO_BASE } from "@/lib/studio/constants";
import type { Period, PlanState, Studio } from "@/lib/studio/types";
import { Select, SearchField } from "../controls";
import { Avatar } from "../ui";
import { AccountMenu } from "./AccountMenu";

const PERIODS: { value: Period; label: string }[] = [
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
  { value: "quarter", label: "Quarterly" },
];

/** Logo + "Studio", in the column above the sidebar. */
export function TopbarBrand() {
  return (
    <Link href={STUDIO_BASE} className="s-top-brand" aria-label="InBetween Studio, Overview">
      <Image src="/images/icon_name_white.png" alt="" width={128} height={17} priority />
      <span className="s-top-brand-sep" aria-hidden />
      <span>Studio</span>
    </Link>
  );
}

export function Topbar({
  studio,
  plan,
  unread,
  onHelp,
}: {
  studio: Studio;
  plan: PlanState;
  unread: number;
  onHelp: () => void;
}) {
  const router = useRouter();
  const onNotifications = usePathname().startsWith(`${STUDIO_BASE}/notifications`);
  const searchRef = useRef<HTMLInputElement>(null);
  const [period, setPeriod] = useState<Period>("month");
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLButtonElement>(null);

  // ⌘K / Ctrl+K focuses the search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const owner = studio.owner;

  return (
    <header className="s-top">
      <form role="search" className="s-top-search" onSubmit={(e) => e.preventDefault()}>
        <SearchField
          inputRef={searchRef}
          label="Search students, coaches, lessons"
          placeholder="Search students, coaches, lessons…"
          shortcut="⌘ K"
          pill
        />
      </form>
      <Select
        label="Period"
        options={PERIODS}
        value={period}
        onChange={setPeriod}
        variant="pill"
        icon={<CalendarDays size={16} aria-hidden />}
        align="end"
      />
      <button type="button" className="s-iconbtn" aria-label="Refresh" title="Refresh" onClick={() => router.refresh()}>
        <RotateCw size={17} aria-hidden />
      </button>
      <Link
        href={`${STUDIO_BASE}/notifications`}
        className="s-iconbtn"
        aria-current={onNotifications ? "page" : undefined}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        title="Notifications"
      >
        <Bell size={17} aria-hidden />
        {unread > 0 ? <span className="s-dot" aria-hidden /> : null}
      </Link>
      <button type="button" className="s-iconbtn" aria-label="Help" title="Help" onClick={onHelp}>
        <CircleHelp size={17} aria-hidden />
      </button>
      <div className="relative flex-none">
        <button
          ref={accountRef}
          type="button"
          className="s-account"
          aria-label={`Account, ${owner.full_name}`}
          aria-haspopup="dialog"
          aria-expanded={accountOpen}
          onClick={() => setAccountOpen((o) => !o)}
        >
          <Avatar name={owner.full_name} size={36} me />
          <span className="s-account-text">
            <span className="s-account-name s-truncate">{owner.full_name}</span>
            <span className="s-account-role">{owner.role === "owner" ? "Studio owner" : "Studio manager"}</span>
          </span>
          <ChevronDown size={15} aria-hidden className="flex-none text-[var(--s-text-3)]" />
        </button>
        <AccountMenu
          open={accountOpen}
          onClose={() => setAccountOpen(false)}
          anchorRef={accountRef}
          studio={studio}
          plan={plan}
          unread={unread}
          onHelp={onHelp}
        />
      </div>
    </header>
  );
}
