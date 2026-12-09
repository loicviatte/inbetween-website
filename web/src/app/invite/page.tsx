import type { Metadata } from "next";
import { AuthShell } from "@/components/AuthShell";
import { InviteOpen } from "./InviteOpen";

export const metadata: Metadata = {
  title: "You’re invited — InBetween",
  description: "Your dance partner added you to InBetween. Open the invite in the app.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// A partner's invite link from the app (Share invite):
// https://www.useinbetween.com/invite?code=THEO-4K7Q2X
// People with the app go straight in on inbetween://invite?code=…; everyone
// else gets the app first, then types the code under "I have a code".
export default async function InvitePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { code: raw } = await searchParams;
  return (
    <AuthShell>
      <InviteOpen code={normalizeInviteCode(typeof raw === "string" ? raw : "")} />
    </AuthShell>
  );
}

// Same rules as the app (services/couple/guestPartner.js): upper case, no
// spaces, long dashes made short, the dash put back before the last six.
// Anything that still isn't NAME-XXXXXX is not shown.
function normalizeInviteCode(raw: string): string {
  let c = raw.toUpperCase().replace(/\s+/g, "").replace(/[‐-―−]/g, "-");
  if (!c.includes("-") && c.length > 6 && /^[A-Z0-9]{6}$/.test(c.slice(-6))) {
    c = `${c.slice(0, -6)}-${c.slice(-6)}`;
  }
  return /^[^\s-][^\s]{0,30}-[A-Z0-9]{6}$/u.test(c) ? c : "";
}
