// The only door between the studio views and their data.
// Today every function returns fixtures from ./mock. To wire real data, replace the
// bodies, keep the signatures. Every function states the sensitivity of what it
// returns (AGENTS.md rule 4).
//
// Server only: views call these from Server Components and pass the results down.

import { MOCK_LATENCY_MS, READINESS } from "./constants";
import {
  BELLINI,
  BELLINI_NOTIFICATIONS,
  BELLINI_NOTIFICATION_PREFS,
  KINGSWAY,
  PLAN_FREE,
  PLAN_NEW,
  PLAN_PRO_TRIAL,
} from "./mock/base";
import {
  BELLINI_COACHES,
  BELLINI_STUDENTS,
  COACH_EXTRA,
  EVENTS,
  PENDING_INVITES,
  PRIVATE_ENTRIES,
  PRIVATE_GROUPS,
  PRIVATE_STATUS,
  STUDIO_TREND,
  UK_OPEN_ENTRIES,
  studentDetail,
} from "./mock/people";
import { ASK_SUGGESTIONS, BELLINI_OVERVIEW, KINGSWAY_ONBOARDING } from "./mock/overview";
import { ASK, COMPETITIONS, CURRENT_CHAT, EXAMPLE_CHAT, INSIGHTS_MONTH, INSIGHTS_NEXT } from "./mock/pro";
import { getScenario, isSpendUnset } from "./scenario";
import type {
  AskContext,
  Chat,
  Competitions,
  Insights,
  InsightsMonth,
  InsightsNext,
  CoachDetail,
  CoachRow,
  NotificationPrefs,
  PendingCoachInvite,
  StudentDetail,
  StudentStats,
  DemoScenario,
  Onboarding,
  Overview,
  Period,
  PlanState,
  Studio,
  StudioNotification,
  StudentRow,
} from "./types";

async function mock<T>(value: T): Promise<T> {
  if (MOCK_LATENCY_MS > 0) await new Promise((r) => setTimeout(r, MOCK_LATENCY_MS));
  // Copy so a view can never mutate the fixtures.
  return structuredClone(value);
}

// data: aggregate
/** Which demo scenario is active (free, pro or new). Demo only, removed when wired. */
export async function getDemoScenario(): Promise<DemoScenario> {
  return getScenario();
}

// data: personal
/** The studio, its owner and manager (names and emails). */
export async function getStudio(): Promise<Studio> {
  const scenario = await getScenario();
  if (scenario === "new") return mock(KINGSWAY);
  return mock((await isSpendUnset()) ? { ...BELLINI, avg_spend_per_student_gbp: null } : BELLINI);
}

// data: aggregate
/** The studio's plan and trial state. */
export async function getPlan(): Promise<PlanState> {
  const scenario = await getScenario();
  return mock(scenario === "pro" ? PLAN_PRO_TRIAL : scenario === "new" ? PLAN_NEW : PLAN_FREE);
}

// data: personal
/** One row per coach. Private coaches come back as counts only. */
export async function getCoaches(): Promise<CoachRow[]> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? [] : BELLINI_COACHES);
}

// data: sensitive
/**
 * Every student: named rows for coaches who share details (minors included),
 * plus one counted line per private coach (no names, no per-student numbers).
 */
export async function getStudents(): Promise<StudentRow[]> {
  const scenario = await getScenario();
  if (scenario === "new") return mock([]);
  const groups: StudentRow[] = PRIVATE_GROUPS.map((g) => {
    const coach = BELLINI_COACHES.find((c) => c.id === g.coach_id)!;
    return { kind: "private_group", ...g, coach_name: coach.full_name, coach_styles: coach.styles };
  });
  return mock([...BELLINI_STUDENTS, ...groups]);
}

// data: sensitive
/**
 * One student: readiness trend, practice, focus areas shared by the coach (lesson
 * topics, no notes, no audio), competitions. Null for unknown ids, and for students
 * of a private coach, who have no id the studio can see.
 */
export async function getStudent(id: string): Promise<StudentDetail | null> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? null : studentDetail(id));
}

// data: sensitive
/**
 * One coach. A coach who shares details comes with their students (names, readiness),
 * most corrected topics and competition couples. A private coach comes with totals only.
 */
export async function getCoach(id: string): Promise<CoachDetail | null> {
  const scenario = await getScenario();
  if (scenario === "new") return mock(null);
  const row = BELLINI_COACHES.find((c) => c.id === id);
  if (!row) return mock(null);
  const studio = 64;
  if (row.sharing === "private") {
    return mock({ ...row, studio_readiness: studio, next_event: EVENTS.uk_open, couples_entered: PRIVATE_ENTRIES[id] ?? 0 });
  }
  const x = COACH_EXTRA[id];
  return mock({
    ...row,
    ready_count: x.ready,
    corrections_fixed: x.fixed,
    corrections_given: x.given,
    studio_readiness: studio,
    studio_corrections_pct: 38,
    trend: x.trend,
    studio_trend: STUDIO_TREND,
    most_corrected: x.topics,
    students: BELLINI_STUDENTS.filter((s) => s.coach_id === id),
    next_event: EVENTS.uk_open,
    entries: UK_OPEN_ENTRIES[id] ?? [],
  });
}

// data: personal
/** Coaches invited by email who have not joined yet. */
export async function getPendingInvites(): Promise<PendingCoachInvite[]> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? [] : PENDING_INVITES);
}

// data: personal
/** Notifications for the studio owner. Titles can mention students' practice. */
export async function getNotifications(): Promise<StudioNotification[]> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? [] : BELLINI_NOTIFICATIONS);
}

// data: aggregate
/**
 * The studio's month: readiness, students behind (a count), lessons, corrections,
 * practice heatmap, readiness trend. Null while the studio has no recorded lessons.
 * Period is accepted but the demo always returns October 2026.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export async function getOverview(period: Period = "month"): Promise<Overview | null> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? null : BELLINI_OVERVIEW);
}

// data: personal
/**
 * Set-up progress of a new studio: lessons recorded so far, invited coaches
 * (names, invite dates), students joined. Null once the studio is established.
 */
export async function getOnboarding(): Promise<Onboarding | null> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? KINGSWAY_ONBOARDING : null);
}

// data: aggregate
/** Suggested questions for Ask InBetween. */
export async function getAskSuggestions(): Promise<string[]> {
  const scenario = await getScenario();
  return mock(scenario === "new" ? ASK_SUGGESTIONS.new : ASK_SUGGESTIONS.established);
}

// data: aggregate
/** How many students the studio has, by status. Private coaches count here, by number only. */
export async function getStudentStats(): Promise<StudentStats> {
  const scenario = await getScenario();
  if (scenario === "new") return mock({ total: 0, named: 0, private: 0, ready: 0, on_track: 0, behind: 0 });
  const named = BELLINI_STUDENTS.length;
  const count = (min: number, max: number) => BELLINI_STUDENTS.filter((s) => s.readiness >= min && s.readiness < max).length;
  const priv = PRIVATE_GROUPS.reduce((n, g) => n + g.student_count, 0);
  return mock({
    total: named + priv,
    named,
    private: priv,
    ready: count(READINESS.ready_min, 101) + PRIVATE_STATUS.ready,
    on_track: count(READINESS.on_track_min, READINESS.ready_min) + PRIVATE_STATUS.on_track,
    behind: count(0, READINESS.on_track_min) + PRIVATE_STATUS.behind,
  });
}

// data: personal
/**
 * Studio Pro insights.
 * - "next": themes for the next group classes, people to act on (names only from coaches
 *   who share; a private coach's students are one counted line), returning corrections.
 * - "month": last month's brief (aggregate: spend kept, class idea, coach capacity).
 */
export async function getInsights(tab: "next"): Promise<InsightsNext>;
export async function getInsights(tab: "month"): Promise<InsightsMonth>;
export async function getInsights(tab: "next" | "month"): Promise<Insights> {
  if (tab === "next") return mock(INSIGHTS_NEXT);
  const studio = await getStudio();
  const spend = studio.avg_spend_per_student_gbp;
  return mock({ ...INSIGHTS_MONTH, avg_spend_gbp: spend, kept_monthly_gbp: spend === null ? null : INSIGHTS_MONTH.came_back * spend });
}

// data: sensitive
/**
 * Competitions: next event, entered couples with readiness and focus (minors included;
 * a private coach's couples are counted only), finals history, upcoming events.
 */
export async function getCompetitions(): Promise<Competitions> {
  return mock(COMPETITIONS);
}

// data: personal
/**
 * Ask InBetween. On Studio Pro: the current conversation (names of students of coaches
 * who share). On Studio Free: a sample conversation about a made-up studio (example: true).
 */
export async function getChat(id?: string): Promise<Chat> {
  void id;
  const plan = await getPlan();
  return mock(plan.tier === "studio_pro" ? CURRENT_CHAT : EXAMPLE_CHAT);
}

// data: personal
/** Suggested questions, demo answers, recent chats and who the AI can see. */
export async function getAskContext(): Promise<AskContext> {
  return mock(ASK);
}

// data: personal
/** The owner's notification settings: email address, email topics, phone pushes. */
export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  const studio = await getStudio();
  return mock({ ...BELLINI_NOTIFICATION_PREFS, email_to: studio.owner.email });
}
