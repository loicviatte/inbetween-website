"use client";

// Account menu under the account pill (DST-Account): who is signed in, the studio
// with its plan, shortcuts, log out. Closes on Escape and on a click outside.

import Link from "next/link";
import { Bell, Check, CircleHelp, CreditCard, LogOut, Plus, User, Users, type LucideIcon } from "lucide-react";
import { useEffect, useRef, type RefObject } from "react";
import { showToast, studioActions } from "@/lib/studio/actions";
import { STUDIO_BASE } from "@/lib/studio/constants";
import type { PlanState, Studio } from "@/lib/studio/types";
import { Popover } from "../Popover";
import { Avatar } from "../ui";

function Item({
  icon: Icon,
  href,
  onClick,
  children,
  aside,
  first,
}: {
  icon: LucideIcon;
  href?: string;
  onClick?: () => void;
  children: React.ReactNode;
  aside?: React.ReactNode;
  first?: React.Ref<HTMLAnchorElement>;
}) {
  const inner = (
    <>
      <Icon size={16} aria-hidden />
      <span className="flex-1">{children}</span>
      {aside}
    </>
  );
  return href ? (
    <Link ref={first} href={href} className="s-pop-item" onClick={onClick}>
      {inner}
    </Link>
  ) : (
    <button type="button" className="s-pop-item" onClick={onClick}>
      {inner}
    </button>
  );
}

export function AccountMenu({
  open,
  onClose,
  anchorRef,
  studio,
  plan,
  unread,
  onHelp,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  studio: Studio;
  plan: PlanState;
  unread: number;
  onHelp: () => void;
}) {
  const firstRef = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    if (open) requestAnimationFrame(() => firstRef.current?.focus());
  }, [open]);

  const role = studio.owner.role === "owner" ? "Owner" : "Manager";

  return (
    <Popover open={open} onClose={onClose} anchorRef={anchorRef} align="end" label="Account" width={312}>
      <div className="flex items-center gap-3 px-3 pb-3 pt-2">
        <Avatar name={studio.owner.full_name} size={40} me />
        <div className="min-w-0">
          <p className="s-truncate text-[15px] font-medium">{studio.owner.full_name}</p>
          <p className="s-truncate text-[13px] text-[var(--s-text-3)]">{studio.owner.email}</p>
        </div>
      </div>
      <p className="px-3 pb-1.5 text-[12.5px] text-[var(--s-text-3)]">Studio</p>
      <div className="flex items-center gap-3 rounded-[18px] bg-black/30 px-3 py-2.5" aria-current="true">
        <Avatar name={studio.name} size={28} studio />
        <span className="min-w-0 flex-1">
          <span className="s-truncate block text-[14px] font-medium">{studio.name}</span>
          <span className="block text-[12.5px] text-[var(--s-text-3)]">
            {role} · {studio.city}
          </span>
        </span>
        <span className="rounded-md bg-[var(--s-gold-soft)] px-1.5 py-0.5 text-[12px] text-[var(--s-gold)]">
          {plan.tier === "studio_pro" ? "Pro" : "Free"}
        </span>
        <Check size={15} aria-label="Current studio" />
      </div>
      <Item icon={Plus} onClick={() => showToast("Demo: nothing was sent")}>
        Add another studio
      </Item>
      <div className="s-pop-sep" />
      <Item icon={User} href={`${STUDIO_BASE}/settings#profile`} onClick={onClose} first={firstRef}>
        Profile &amp; studio
      </Item>
      <Item icon={Users} href={`${STUDIO_BASE}/coaches#invite`} onClick={onClose}>
        Coaches &amp; invitations
      </Item>
      <Item icon={CreditCard} href={`${STUDIO_BASE}/plans`} onClick={onClose}>
        Plans &amp; billing
      </Item>
      <Item
        icon={Bell}
        href={`${STUDIO_BASE}/notifications`}
        onClick={onClose}
        aside={unread > 0 ? <span className="text-[12.5px] text-[var(--s-text-3)]">{unread} new</span> : null}
      >
        Notifications
      </Item>
      <Item
        icon={CircleHelp}
        onClick={() => {
          onClose();
          onHelp();
        }}
      >
        Help &amp; support
      </Item>
      <div className="s-pop-sep" />
      <Item
        icon={LogOut}
        onClick={() => {
          onClose();
          studioActions.logOut();
        }}
      >
        Log out
      </Item>
    </Popover>
  );
}
