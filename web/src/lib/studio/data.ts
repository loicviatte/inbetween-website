// The only door between the studio views and their data.
// Today every function returns fixtures from ./mock. To wire real data, replace the
// bodies, keep the signatures. Every function states the sensitivity of what it
// returns (AGENTS.md rule 4).
//
// Server only: views call these from Server Components and pass the results down.
//
// LIVE vs DEMO (src/lib/studio/live.ts): a signed-in studio member gets the studio's
// own numbers from the studio_dashboard_* functions in Supabase (inbetween-app
// migrations 20261210b and 20261211a), which check membership, the plan and each
// coach's choice. Anyone else sees the demo. Live: studio, coaches, students,
// overview, set-up, Insights and Ask (Studio Pro) and competitions (entered by the
// studio). Notifications stay demo-only and come back empty for a live studio.

import { ALERT_DAYS_BEFORE, MOCK_LATENCY_MS, READINESS } from "./constants";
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
import { getLive, rpc, type LiveSession } from "./live";
import type {
  AskContext,
  Chat,
  ChatMessage,
  ChatSummary,
  InsightsPreview,
  Competitions,
  CompetitionEventRow,
  ManagedEntry,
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

type LiveStudio = LiveSession & { studioId: string };

/** The live session with a studio, or null (demo, or signed in before set-up). */
async function liveStudio(): Promise<LiveStudio | null> {
  const live = await getLive();
  return live?.studioId ? (live as LiveStudio) : null;
}

/** First day of this month and today, London time. */
function londonDates(): { month: string; today: string } {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(new Date());
  return { month: `${today.slice(0, 7)}-01`, today };
}

const DANCE_STYLES = ["latin", "ballroom", "ten_dance"] as const;

async function mock<T>(value: T): Promise<T> {
  if (MOCK_LATENCY_MS > 0) await new Promise((r) => setTimeout(r, MOCK_LATENCY_MS));
  // Copy so a view can never mutate the fixtures.
  return structuredClone(value);
}

// data: aggregate
/** Which demo scenario is active (free, pro or new). Demo only, removed when wired. */
export async function getDemoScenario(): Promise<DemoScenario> {
  if (await getLive()) return "free";
  return getScenario();
}

// data: personal
/** The studio, its owner and manager (names and emails). */
export async function getStudio(): Promise<Studio> {
  const live = await getLive();
  if (live) {
    const { month, today } = londonDates();
    if (!live.studioId) {
      // Signed in, studio not created yet (set-up step 1).
      return {
        id: "", name: "", code: "", city: "", address: "", styles: [], class_tags: [],
        owner: { id: live.userId, full_name: "", email: live.email, role: "owner" },
        manager: null, month, as_of: today, avg_spend_per_student_gbp: null,
      };
    }
    const row = await rpc<Omit<Studio, "month" | "as_of" | "styles"> & { styles: string[] }>(
      live, "studio_dashboard_studio", { p_studio: live.studioId },
    );
    return {
      ...row,
      styles: row.styles.filter((x): x is Studio["styles"][number] => (DANCE_STYLES as readonly string[]).includes(x)),
      avg_spend_per_student_gbp: row.avg_spend_per_student_gbp === null ? null : Number(row.avg_spend_per_student_gbp),
      group_class_price_gbp: row.group_class_price_gbp == null ? null : Number(row.group_class_price_gbp),
      month,
      as_of: today,
    };
  }
  const scenario = await getScenario();
  if (scenario === "new") return mock(KINGSWAY);
  return mock((await isSpendUnset()) ? { ...BELLINI, avg_spend_per_student_gbp: null } : BELLINI);
}

// data: aggregate
/** The studio's plan and trial state. */
export async function getPlan(): Promise<PlanState> {
  const live = await liveStudio();
  if (live) {
    // Billing is phase 3: the plan is set by hand on the studio (migration 20261210d).
    const [plan, stats] = await Promise.all([
      rpc<Omit<PlanState, "active_students">>(live, "studio_dashboard_plan", { p_studio: live.studioId }),
      getStudentStats(),
    ]);
    return { ...plan, active_students: stats.total };
  }
  if (await getLive()) {
    return { tier: "studio_free", trial_ends_at: null, trial_days_left: null, active_students: 0 };
  }
  const scenario = await getScenario();
  return mock(scenario === "pro" ? PLAN_PRO_TRIAL : scenario === "new" ? PLAN_NEW : PLAN_FREE);
}

// data: personal
/** One row per coach. Private coaches come back as counts only. */
export async function getCoaches(): Promise<CoachRow[]> {
  const live = await liveStudio();
  if (live) return rpc<CoachRow[]>(live, "studio_dashboard_coaches", { p_studio: live.studioId });
  if (await getLive()) return [];
  const scenario = await getScenario();
  return mock(scenario === "new" ? [] : BELLINI_COACHES);
}

// data: sensitive
/**
 * Every student: named rows for coaches who share details (minors included),
 * plus one counted line per private coach (no names, no per-student numbers).
 */
export async function getStudents(): Promise<StudentRow[]> {
  const live = await liveStudio();
  if (live) return rpc<StudentRow[]>(live, "studio_dashboard_students", { p_studio: live.studioId });
  if (await getLive()) return [];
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
  const live = await liveStudio();
  if (live) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    return rpc<StudentDetail | null>(live, "studio_dashboard_student", { p_studio: live.studioId, p_student: id });
  }
  if (await getLive()) return null;
  const scenario = await getScenario();
  return mock(scenario === "new" ? null : studentDetail(id));
}

// data: sensitive
/**
 * One coach. A coach who shares details comes with their students (names, readiness),
 * most corrected topics and competition couples. A private coach comes with totals only.
 */
export async function getCoach(id: string): Promise<CoachDetail | null> {
  const live = await liveStudio();
  if (live) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    return rpc<CoachDetail | null>(live, "studio_dashboard_coach", { p_studio: live.studioId, p_coach: id });
  }
  if (await getLive()) return null;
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
  const live = await liveStudio();
  if (live) return rpc<PendingCoachInvite[]>(live, "studio_dashboard_pending_invites", { p_studio: live.studioId });
  if (await getLive()) return [];
  const scenario = await getScenario();
  return mock(scenario === "new" ? [] : PENDING_INVITES);
}

// data: personal
/** Notifications for the studio owner. Titles can mention students' practice. */
export async function getNotifications(): Promise<StudioNotification[]> {
  if (await getLive()) return []; // phase 2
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
  const live = await liveStudio();
  if (live) {
    // The overview opens after the set-up's first lessons (onboarding milestones).
    if (await getOnboarding()) return null;
    return rpc<Overview | null>(live, "studio_dashboard_overview", { p_studio: live.studioId });
  }
  if (await getLive()) return null;
  const scenario = await getScenario();
  return mock(scenario === "new" ? null : BELLINI_OVERVIEW);
}

// data: personal
/**
 * Set-up progress of a new studio: lessons recorded so far, invited coaches
 * (names, invite dates), students joined. Null once the studio is established.
 */
export async function getOnboarding(): Promise<Onboarding | null> {
  const live = await liveStudio();
  if (live) {
    const o = await rpc<Onboarding>(live, "studio_dashboard_onboarding", { p_studio: live.studioId });
    return o.lessons_recorded < o.lessons_needed ? o : null;
  }
  if (await getLive()) {
    return { lessons_recorded: 0, lessons_needed: 3, coaches: [], coaches_planned: 0, students_joined: 0, privacy_reviewed: false };
  }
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
  const live = await liveStudio();
  if (live) return rpc<StudentStats>(live, "studio_dashboard_student_stats", { p_studio: live.studioId });
  if (await getLive()) return { total: 0, named: 0, private: 0, ready: 0, on_track: 0, behind: 0 };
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
  const live = await getLive();
  if (live) {
    const studio = await liveStudio();
    const plan = studio ? await getPlan() : null;
    if (studio && plan?.tier === "studio_pro") {
      return tab === "next"
        ? rpc<InsightsNext>(studio, "studio_dashboard_insights_next", { p_studio: studio.studioId })
        : rpc<InsightsMonth>(studio, "studio_dashboard_insights_month", { p_studio: studio.studioId });
    }
    // Studio Free (or no studio yet): nothing computed, so the locked screen never
    // shows the demo's numbers as the studio's own.
    if (tab === "next") {
      return {
        tab: "next", follow_up_days: 14, attended_sessions: 0, classes: [],
        people: { no_practice: [], corrections_returning: [], fewer_lessons: [] },
        returning: { styles: [], categories: [], values: [], top: null },
      };
    }
    return {
      tab: "month", next_brief_on: londonDates().month, acted: 0, came_back: 0,
      kept_monthly_gbp: null, avg_spend_gbp: null, class_idea: null, capacity: [], bootcamp: null,
    };
  }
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
export async function getCompetitions(): Promise<Competitions | null> {
  const live = await liveStudio();
  if (live) {
    const [row, results] = await Promise.all([
      rpc<Omit<Competitions, "alert_open"> | null>(live, "studio_dashboard_competitions", { p_studio: live.studioId }),
      // Results by student (app migration 20261212a): null until a dancer enters a result.
      rpc<Competitions["results"]>(live, "studio_dashboard_competition_results", { p_studio: live.studioId }).catch(() => null),
    ]);
    if (!row) return null;
    const days = (Date.parse(row.next_event.date) - Date.parse(londonDates().today)) / 86_400_000;
    return { ...row, alert_open: days <= ALERT_DAYS_BEFORE, results: normaliseResults(results) };
  }
  if (await getLive()) return null;
  if ((await getScenario()) === "new") return mock(null); // no events yet
  return mock(COMPETITIONS);
}

/** The RPC's rows → the card's shape (couple name, category, coach first name). */
function normaliseResults(r: Competitions["results"] | undefined): Competitions["results"] {
  if (!r || !Array.isArray(r.rows) || r.rows.length === 0) return null;
  const rounds: Record<string, string> = {
    round_1: "1st round", round_2: "2nd round", round_3: "3rd round", round_4: "4th round", round_5: "5th round",
    quarter_final: "Quarter-final", semi_final: "Semi-final", final: "Final", did_not_dance: "Did not dance",
  };
  return {
    event: r.event,
    date: r.date,
    rows: r.rows.map((row) => {
      const raw = row as unknown as Record<string, unknown>;
      return {
        ...row,
        couple: (raw.couple as string) ?? (raw.name as string) ?? "",
        round: rounds[row.round] ?? row.round,
        place: row.place == null ? null : Math.floor(Number(row.place)),
      };
    }),
  };
}

// data: personal
/**
 * Ask InBetween. On Studio Pro: the current conversation (names of students of coaches
 * who share). On Studio Free: a sample conversation about a made-up studio (example: true).
 */
export async function getChat(id?: string): Promise<Chat> {
  const plan = await getPlan();
  const live = await liveStudio();
  if (live && plan.tier === "studio_pro") {
    const empty: Chat = { id: "new", title: "New chat", started_at: new Date().toISOString(), scope: "all", messages: [], example: false };
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) return empty;
    const row = await rpc<Omit<Chat, "scope" | "example"> | null>(live, "studio_ask_chat", { p_studio: live.studioId, p_chat: id });
    return row ? { ...row, scope: "all", example: false } : empty;
  }
  return mock(plan.tier === "studio_pro" ? CURRENT_CHAT : EXAMPLE_CHAT);
}

// data: personal
/** Suggested questions, demo answers, recent chats and who the AI can see. */
export async function getAskContext(): Promise<AskContext> {
  const live = await liveStudio();
  if (live) {
    const [coaches, recent, plan] = await Promise.all([getCoaches(), getRecentChats(), getPlan()]);
    return {
      suggestions: await getAskSuggestions(),
      // Live answers come from the studio-ask function; the locked screen keeps the example.
      answers: plan.tier === "studio_pro" ? {} : ASK.answers,
      fallback: ASK.fallback,
      recent,
      sharing_coaches: coaches.filter((c) => c.sharing === "shares_details").map((c) => c.full_name),
      private_coaches: coaches.filter((c) => c.sharing !== "shares_details").map((c) => c.full_name),
    };
  }
  return mock(ASK);
}

// data: personal
/** The owner's notification settings: email address, email topics, phone pushes. */
export async function getNotificationPrefs(): Promise<NotificationPrefs> {
  const live = await getLive();
  if (live) {
    // Phase 2 stores these. Until then: defaults, sent to the signed-in owner.
    return { ...structuredClone(BELLINI_NOTIFICATION_PREFS), email_to: live.email };
  }
  const studio = await getStudio();
  return mock({ ...BELLINI_NOTIFICATION_PREFS, email_to: studio.owner.email });
}

// ---------------------------------------------------------------- Studio Pro (names from the Pro brief)

// data: aggregate
/** The counts the locked Insights screen shows before the trial (no names). */
export async function getInsightsLockedPreview(): Promise<InsightsPreview> {
  const [next, comps, coaches] = await Promise.all([getInsights("next"), getCompetitions(), getCoaches()]);
  const themed = next.classes.filter((c) => c.next_class !== null);
  const count = (rows: InsightsNext["people"]["no_practice"]) => rows.reduce((n, r) => n + (r.kind === "named" ? 1 : r.count), 0);
  return {
    classes_with_theme: themed.length,
    students_helped: themed.reduce((n, c) => n + c.students, 0),
    to_follow_up: count(next.people.no_practice) + count(next.people.corrections_returning) + count(next.people.fewer_lessons),
    bootcamp_event: comps?.next_event.name ?? null,
    bootcamp_couples: comps?.next_event.couples_entered ?? 0,
    sharing_coaches: coaches.filter((c) => c.sharing === "shares_details").length,
    total_coaches: coaches.length,
  };
}

// data: personal
/** Insights "Next classes". The style filter is applied on screen; the argument is kept for the real query. */
export async function getInsightsNextClasses(filter: "all" | "latin" | "ballroom" = "all"): Promise<InsightsNext> {
  void filter;
  return getInsights("next");
}

// data: aggregate
/** Insights "This month" (avg_spend_gbp is null when the studio has not set it). */
export async function getInsightsMonth(): Promise<InsightsMonth> {
  return getInsights("month");
}

// data: aggregate
/** The sample conversation shown on the locked Ask screen (made-up studio, "Coach A"…). */
export async function getAskExample(): Promise<Chat> {
  return mock(EXAMPLE_CHAT);
}

// data: personal
/** Recent Ask InBetween conversations (title and date). */
export async function getRecentChats(): Promise<ChatSummary[]> {
  const live = await liveStudio();
  if (live) {
    if ((await getPlan()).tier !== "studio_pro") return [];
    return rpc<ChatSummary[]>(live, "studio_ask_recent", { p_studio: live.studioId });
  }
  return mock(ASK.recent);
}

// data: personal
/**
 * Answer to a question in Ask InBetween. Demo: the fixture answer for a suggested question,
 * or a fixed answer that says it is a demo. Live studios ask through askStudio (server-actions.ts),
 * which calls the studio-ask function.
 */
export async function askQuestion(text: string): Promise<ChatMessage> {
  const answer = ASK.answers[text.trim()] ?? ASK.fallback;
  return mock({ ...answer, id: `${answer.id}-${Date.now()}` });
}

// data: aggregate
/** Every event of the studio, newest first (managing entries). Demo: the fixture events. */
export async function getCompetitionEvents(): Promise<CompetitionEventRow[]> {
  const live = await liveStudio();
  if (live) return rpc<CompetitionEventRow[]>(live, "studio_dashboard_competition_events", { p_studio: live.studioId });
  if (await getLive()) return [];
  if ((await getScenario()) === "new") return mock([]);
  return mock(COMPETITIONS.upcoming.map(({ entries_final, ...e }) => { void entries_final; return { ...e, past: false }; }));
}

// data: sensitive
/** One event's entries the studio manages (couples of coaches who share; names). Null for an unknown event. */
export async function getCompetitionEntries(eventId: string): Promise<ManagedEntry[] | null> {
  const live = await liveStudio();
  if (live) {
    if (!/^[0-9a-f-]{36}$/i.test(eventId)) return null;
    return rpc<ManagedEntry[] | null>(live, "studio_dashboard_competition_entries", { p_studio: live.studioId, p_competition: eventId });
  }
  if (await getLive()) return null;
  if (eventId !== COMPETITIONS.next_event.id) return mock([]);
  return mock(
    COMPETITIONS.rows.flatMap((r) =>
      r.kind === "named" ? [{ id: r.id, student_a: r.id, student_b: null, couple: r.couple, category: r.category, reached_final: null }] : [],
    ),
  );
}
