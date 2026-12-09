"use client";

// Bottom row of Coaches: what sharing shows the studio, and pending invitations.

import { Check, Copy, Eye, Lock, Mail, RotateCw, Send } from "lucide-react";
import { useState } from "react";
import { showToast, studioActions } from "@/lib/studio/actions";
import { PRICES, STUDIO_BASE } from "@/lib/studio/constants";
import { firstName, relativeDay } from "@/lib/studio/format";
import type { CoachRow, IsoDate, PendingCoachInvite } from "@/lib/studio/types";
import { InfoTip } from "../controls";
import { Button, MoreLink } from "../ui";

function Item({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-[7px] text-[14.5px]">
      {ok ? (
        <Check size={15} aria-hidden className="flex-none text-[var(--s-green)]" />
      ) : (
        <Lock size={14} aria-hidden className="flex-none text-[var(--s-text-3)]" />
      )}
      <span className="s-sr-only">{ok ? "Shown: " : "Not shown: "}</span>
      {children}
    </li>
  );
}

export function SharingExplainer({ coaches }: { coaches: CoachRow[] }) {
  const sharing = coaches.filter((c) => c.sharing === "shares_details");
  const priv = coaches.filter((c) => c.sharing === "private");
  const firstSharing = sharing[0];
  const onePrivate = priv.length === 1 ? priv[0] : null;

  return (
    <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="sharing-shows">
      <div className="mb-4 flex items-center gap-3">
        <span className="s-icon-badge">
          <Eye size={14} aria-hidden />
        </span>
        <h2 id="sharing-shows" className="s-card-title flex-1" style={{ fontSize: 15 }}>
          What sharing shows you
        </h2>
        <InfoTip>Coaches choose in their own app. The studio never sees lesson audio or transcripts.</InfoTip>
      </div>
      <div className="grid flex-1 gap-3" style={{ gridTemplateColumns: priv.length ? "repeat(2, minmax(0, 1fr))" : "minmax(0, 1fr)" }}>
        <div className="s-block flex flex-col">
          <p className="mb-2 flex flex-wrap items-center gap-x-2.5 text-[13px] text-[var(--s-text-3)]">
            <span className="inline-flex items-center gap-1.5 text-[var(--s-text-2)]">
              <Check size={14} aria-hidden /> Shares details
            </span>
            {sharing.map((c) => firstName(c.full_name)).join(", ")}
          </p>
          <ul className="m-0 list-none p-0">
            <Item ok>Readiness per student</Item>
            <Item ok>Students behind, by name</Item>
            <Item ok>Most corrected topics</Item>
            <Item ok>Weekly lesson rhythm</Item>
          </ul>
          {firstSharing ? (
            <div className="mt-auto pt-4">
              <MoreLink href={`${STUDIO_BASE}/students?coach=${firstSharing.id}`}>
                See {firstName(firstSharing.full_name)}&rsquo;s students
              </MoreLink>
            </div>
          ) : null}
        </div>
        {priv.length ? (
          <div className="s-block flex flex-col">
            <p className="mb-2 flex flex-wrap items-center gap-x-2.5 text-[13px] text-[var(--s-text-3)]">
              <span className="inline-flex items-center gap-1.5 text-[var(--s-text-2)]">
                <Lock size={13} aria-hidden /> Private
              </span>
              {priv.map((c) => firstName(c.full_name)).join(", ")}
            </p>
            <ul className="m-0 list-none p-0">
              <Item ok>Students, lessons, average</Item>
              <Item ok>How many are behind</Item>
              <Item ok={false}>No names or per-student scores</Item>
              <Item ok={false}>No corrections or topics</Item>
            </ul>
            <div className="mt-auto pt-4">
              <Button
                variant="outline"
                size="sm"
                icon={<Send size={14} aria-hidden />}
                onClick={() => priv.forEach((c) => studioActions.requestCoachSharing(c.id))}
              >
                {onePrivate ? `Ask ${firstName(onePrivate.full_name)} to share` : "Ask them to share"}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

export function PendingInvitations({ invites, code, asOf }: { invites: PendingCoachInvite[]; code: string; asOf: IsoDate }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      showToast("Studio code copied");
    } catch {
      showToast(`Studio code: ${code}`);
    }
  };

  return (
    <section className="s-card flex flex-col" style={{ padding: 20 }} aria-labelledby="pending-inv">
      <div className="flex items-center gap-3">
        <span className="s-icon-badge">
          <Mail size={14} aria-hidden />
        </span>
        <h2 id="pending-inv" className="s-card-title flex-1" style={{ fontSize: 15 }}>
          Pending invitations
        </h2>
        <span className="text-[13px] text-[var(--s-text-3)]">{invites.length} pending</span>
      </div>
      <ul className="s-rows m-0 mt-3 list-none p-0">
        {invites.map((inv) => (
          <li key={inv.id} className="flex items-center gap-3 py-3" style={{ background: "var(--s-hairline) top / 100% 1px no-repeat" }}>
            <span className="s-icon-badge s-icon-badge--lg">
              <Mail size={14} aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="s-truncate text-[14.5px] font-medium" title={inv.email}>
                {inv.email}
              </span>
              <span className="text-[13px] text-[var(--s-text-3)]">Invited {relativeDay(inv.invited_at, asOf).toLowerCase()}</span>
            </span>
            <Button
              variant="outline"
              size="sm"
              icon={<RotateCw size={14} aria-hidden />}
              aria-label={`Resend invite to ${inv.email}`}
              onClick={() => studioActions.resendInvite(inv.id)}
            >
              Resend
            </Button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[14px] text-[var(--s-text-2)]">
        Coaches you invite get a <strong className="font-semibold text-white">{PRICES.coach_trial_days_via_studio}-day trial</strong> instead of{" "}
        {PRICES.coach_trial_days_default}.
      </p>
      <button type="button" className="s-link mt-1 self-start" onClick={copy}>
        <Copy size={14} aria-hidden /> Studio code {code}
      </button>
      <form
        id="invite"
        className="s-block mt-4 flex flex-col gap-2.5 scroll-mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!/^\S+@\S+\.\S+$/.test(email)) {
            setError("Enter a full email address.");
            return;
          }
          setError(null);
          studioActions.inviteCoach({ email });
          setEmail("");
        }}
        noValidate
      >
        <label htmlFor="invite-email" className="text-[13.5px] font-medium">
          Invite another coach
        </label>
        <div className="flex items-center gap-2">
          <input
            id="invite-email"
            type="email"
            className="s-input"
            style={{ borderRadius: 999, minHeight: 40, height: 40 }}
            placeholder="coach@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "invite-err" : undefined}
          />
          <Button type="submit" variant="white" size="sm" icon={<Send size={14} aria-hidden />} style={{ minHeight: 40 }}>
            Send
          </Button>
        </div>
        {error ? (
          <span id="invite-err" className="s-field-error">
            {error}
          </span>
        ) : null}
      </form>
    </section>
  );
}
