// Product constants for the studio dashboard. Prices and thresholds live here
// and nowhere else. Check prices before going live.

import type { DanceStyle, DemoScenario, ReadinessStatus } from "./types";

export const PRICES = {
  currency: "GBP",
  studio_free_monthly: 0,
  studio_pro_monthly: 49,
  studio_pro_trial_days: 14,
  student_premium_monthly: 4.5,
  /** Coaches who join through a studio get a longer trial. */
  coach_trial_days_via_studio: 45,
  coach_trial_days_default: 30,
} as const;

/** Premium calculator bounds on Plans and Setup 3. */
export const PREMIUM_CALCULATOR = { min: 1, max: 5000 } as const;

/** Ready ≥ 70 %, On track 60–69 %, Behind < 60 %. */
export const READINESS = { ready_min: 70, on_track_min: 60 } as const;

export function readinessStatus(value: number | null): ReadinessStatus {
  if (value === null) return "behind";
  if (value >= READINESS.ready_min) return "ready";
  if (value >= READINESS.on_track_min) return "on_track";
  return "behind";
}

export const READINESS_LABEL: Record<ReadinessStatus, string> = {
  ready: "Ready",
  on_track: "On track",
  behind: "Behind",
};

/** The goal line on readiness charts: the Behind threshold. */
export const STUDIO_GOAL_PCT = READINESS.on_track_min;

/** Milestones shown to a new studio before its numbers appear. */
export const ONBOARDING_MILESTONES = [
  { id: "first", lessons: 1, label: "1 lesson", unlocks: "Focus points for coach and students" },
  { id: "overview", lessons: 3, label: "3 lessons", unlocks: "Your studio overview" },
  { id: "month", lessons: null, label: "1 month", unlocks: "Month-on-month evolution" },
] as const;

/** Options of the studio set-up (DST-SetupStudio, DST-SetupCoaches). */
export const SETUP_OPTIONS = {
  styles: ["Latin", "Ballroom", "10-dance", "Juniors", "Social", "Pro-Am", "Formation"],
  coaches: ["Just me", "2–3", "4–6", "7+"],
  students: ["Up to 20", "21–40", "41–80", "80+"],
  /** Estimate shown for each students range (upper bound), used for the Premium line. */
  students_estimate: [20, 40, 80, 100],
  booking: ["Text or WhatsApp", "Booking app", "Front desk", "Other"],
  coach_styles: ["Latin", "Ballroom", "10-dance", "Juniors", "Social"],
};

/** Class tags a studio can pick on its profile. */
export const CLASS_TAG_OPTIONS = ["Latin", "Ballroom", "10-dance", "Juniors", "Salsa", "Argentine tango"];

/** Customer service shown in Help. Check before going live. */
export const SUPPORT = {
  email: "hello@useinbetween.com",
  hours: "Mon–Fri, 9:00–18:00 UK",
  reply_time: "replies in under 2 hours",
  setup_call_minutes: 15,
  agents: ["Lena V.", "Adam L."],
} as const;

/** Groups smaller than this are merged into "Other" so nobody can be recognised. */
export const MIN_GROUP_SIZE = 3;

// ---------------------------------------------------------------- Studio Pro (names from the Pro brief)

export const STUDIO_PRO_PRICE_GBP = PRICES.studio_pro_monthly;
export const TRIAL_DAYS = PRICES.studio_pro_trial_days;
/** The reminder email goes out this many days before the first charge. */
export const TRIAL_REMINDER_DAYS_BEFORE = 3;
export const PREMIUM_PER_STUDENT_GBP = PRICES.student_premium_monthly;
export const PREMIUM_MAX_STUDENTS = PREMIUM_CALCULATOR.max;
export const READY_MIN = READINESS.ready_min;
export const BEHIND_MAX = READINESS.on_track_min;
/** A class type needs this many recorded classes before it gets a theme. */
export const MIN_CLASSES_FOR_THEME = 3;

/**
 * Competitions on Studio Free: open by default. Set to true to keep the competition
 * alerts and "Premium revision plans" for Studio Pro (open question in the Pro brief).
 */
export const COMPETITIONS_EXTRAS_PRO_ONLY = false;

/** Simulated "typing" delay before a demo answer appears in Ask InBetween. */
export const ASK_DEMO_REPLY_MS = 900;

export const STYLE_LABEL: Record<DanceStyle, string> = {
  latin: "Latin",
  ballroom: "Ballroom",
  ten_dance: "10-dance",
};

// ---------------------------------------------------------------- demo

export const DEMO_SCENARIOS: DemoScenario[] = ["free", "pro", "new"];
export const DEFAULT_SCENARIO: DemoScenario = "free";
/** Set by src/proxy.ts from ?demo=free|pro|new. */
export const DEMO_COOKIE = "studio_demo";
/** Set by src/proxy.ts from ?spend=unset|set (studio without an average spend per student). */
export const DEMO_SPEND_COOKIE = "studio_demo_spend";
/** Competition alerts open this many days before the event. */
export const ALERT_DAYS_BEFORE = 30;
/** Fake latency of the mock data layer, so loading skeletons can be seen. */
export const MOCK_LATENCY_MS = 250;

// ---------------------------------------------------------------- shell

/**
 * Pending decision (brief 6.0): DST-Overview was drawn without the top bar.
 * false hides the top bar on the Overview only; every other screen keeps it.
 */
export const SHOW_TOPBAR_ON_OVERVIEW = true;

export const STUDIO_BASE = "/studio";
