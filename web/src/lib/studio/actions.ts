// Every studio action that would do something real (invite, send, export, pay, delete).
// In the demo they only show the toast "Demo: nothing was sent".
// To wire one, replace its body. Keep the name and the arguments.
//
// Wired (live when signed in, demo otherwise): inviteCoach, inviteCoaches, revokeInvite,
// saveSettings("profile", values), logOut, and the competitions (add, delete, enter,
// remove, result). The rest stay demo.
//
// Client side: call from event handlers. The toast is shown by <Toaster />.

import { STUDIO_BASE } from "./constants";
import {
  addCompetition as addCompetitionAction,
  deleteCompetition as deleteCompetitionAction,
  enterCouple as enterCoupleAction,
  removeEntry as removeEntryAction,
  setEntryResult as setEntryResultAction,
  inviteCoaches as inviteCoachesAction,
  revokeInvite as revokeInviteAction,
  saveStudioProfile,
  signOutOwner,
  type ActionResult,
} from "./server-actions";

export const DEMO_TOAST_EVENT = "studio:toast";
export const DEMO_NOTICE = "Demo: nothing was sent";

export function showToast(message: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(DEMO_TOAST_EVENT, { detail: message }));
}

function demo(): void {
  showToast(DEMO_NOTICE);
}

export type RunStatus = "ok" | "demo" | "error";

/** Runs a Server Function, shows its message (or the demo toast), reports how it went. */
export async function run(p: Promise<ActionResult>, after?: () => void): Promise<RunStatus> {
  try {
    const r = await p;
    if ("demo" in r) {
      demo();
      return "demo";
    }
    if (!r.ok) {
      showToast(r.error);
      return "error";
    }
    if (r.message) showToast(r.message);
    after?.();
    return "ok";
  } catch {
    showToast("Something went wrong. Check your connection and try again.");
    return "error";
  }
}

const reload = () => window.setTimeout(() => window.location.reload(), 900);

/* eslint-disable @typescript-eslint/no-unused-vars */
export const studioActions = {
  inviteCoach: (input: { email: string; name?: string }): Promise<RunStatus> => {
    if (!input.email.trim()) {
      // "Invite a coach" buttons without a form: the invite box on Coaches.
      window.location.assign(`${STUDIO_BASE}/coaches#invite-email`);
      return Promise.resolve("ok");
    }
    return run(inviteCoachesAction([input.email]), reload);
  },
  inviteCoaches: (emails: string[]): Promise<RunStatus> => run(inviteCoachesAction(emails)),
  revokeInvite: (inviteId: string): Promise<RunStatus> => run(revokeInviteAction(inviteId), reload),
  // The invitation email is phase 2.
  resendInvite: (inviteId: string) => demo(),
  sendRecordingGuide: (coachId: string) => demo(),
  requestCoachSharing: (coachId: string) => demo(),
  messageCoach: (coachId: string, text?: string) => demo(),
  offerPremium: (studentIds: string[]) => demo(),
  sendProgressRecap: (studentIds: string[]) => demo(),
  sendClassNudge: (classId: string) => demo(),
  exportReport: (view: string) => demo(),
  // Without a name and date: open the events page, where the form is.
  addCompetition: (input: { name: string; date: string }): Promise<RunStatus> => {
    if (!input.name.trim() || !input.date) {
      window.location.assign(`${STUDIO_BASE}/competitions/events#add-event`);
      return Promise.resolve("ok");
    }
    return run(addCompetitionAction(input), reload);
  },
  deleteCompetition: (eventId: string): Promise<RunStatus> => run(deleteCompetitionAction(eventId), reload),
  enterCouple: (input: { eventId: string; studentA: string; studentB: string | null; category: string }): Promise<RunStatus> =>
    run(enterCoupleAction(input), reload),
  removeEntry: (entryId: string): Promise<RunStatus> => run(removeEntryAction(entryId), reload),
  setEntryResult: (entryId: string, reachedFinal: boolean | null): Promise<RunStatus> => run(setEntryResultAction(entryId, reachedFinal)),
  askQuestion: (question: string) => demo(),
  sendSupportMessage: (input: { topic: string; message: string }) => demo(),
  startTrial: () => demo(),
  submitCheckout: (input: Record<string, string>) => demo(),
  saveSettings: (section: string, values?: Parameters<typeof saveStudioProfile>[0]): Promise<RunStatus> | void =>
    section === "profile" && values ? run(saveStudioProfile(values), reload) : demo(),
  transferOwnership: () => demo(),
  closeStudio: () => demo(),
  createStudioAccount: (input: { email: string }) => demo(),
  logOut: (): Promise<RunStatus> => run(signOutOwner(), () => window.location.assign(`${STUDIO_BASE}/signin`)),
};
/* eslint-enable @typescript-eslint/no-unused-vars */
