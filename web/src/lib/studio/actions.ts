// Every studio action that would do something real (invite, send, export, pay, delete).
// In the demo they only show the toast "Demo: nothing was sent".
// To wire one, replace its body. Keep the name and the arguments.
//
// Client side: call from event handlers. The toast is shown by <Toaster />.

export const DEMO_TOAST_EVENT = "studio:toast";
export const DEMO_NOTICE = "Demo: nothing was sent";

export function showToast(message: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<string>(DEMO_TOAST_EVENT, { detail: message }));
}

function demo(): void {
  showToast(DEMO_NOTICE);
}

/* eslint-disable @typescript-eslint/no-unused-vars */
export const studioActions = {
  inviteCoach: (input: { email: string; name?: string }) => demo(),
  resendInvite: (inviteId: string) => demo(),
  sendRecordingGuide: (coachId: string) => demo(),
  requestCoachSharing: (coachId: string) => demo(),
  messageCoach: (coachId: string, text?: string) => demo(),
  offerPremium: (studentIds: string[]) => demo(),
  sendProgressRecap: (studentIds: string[]) => demo(),
  sendClassNudge: (classId: string) => demo(),
  exportReport: (view: string) => demo(),
  addCompetition: (input: { name: string; date: string }) => demo(),
  askQuestion: (question: string) => demo(),
  sendSupportMessage: (input: { topic: string; message: string }) => demo(),
  startTrial: () => demo(),
  submitCheckout: (input: Record<string, string>) => demo(),
  saveSettings: (section: string) => demo(),
  transferOwnership: () => demo(),
  closeStudio: () => demo(),
  createStudioAccount: (input: { email: string }) => demo(),
  logOut: () => demo(),
};
/* eslint-enable @typescript-eslint/no-unused-vars */
