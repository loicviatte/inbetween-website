// Types for the studio dashboard. Shapes stay as close as possible to what the
// database will return: uuid strings, ISO dates, snake_case for database fields.
//
// Privacy is enforced here, not in the views:
// - A coach who keeps lessons private is a different type (`sharing: "private"`).
//   Rows that come from a private coach have no name, no initials, no per-student
//   readiness, no lesson dates. Only counts.
// - Nothing in these types can carry audio or transcripts.

export type Uuid = string;
/** ISO 8601 date or date-time, e.g. "2026-10-28" or "2026-10-28T18:30:00Z". */
export type IsoDate = string;

export type DemoScenario = "free" | "pro" | "new";
export type Period = "week" | "month" | "quarter";

export type DanceStyle = "latin" | "ballroom" | "ten_dance";
export type ReadinessStatus = "ready" | "on_track" | "behind";
export type SharingMode = "shares_details" | "private";
export type PlanTier = "studio_free" | "studio_pro";
/** Used to write sentences about a person ("She skipped her last 2 lessons"). */
export type Pronouns = "she" | "he" | "they";

// ---------------------------------------------------------------- studio

export interface StudioMember {
  id: Uuid;
  full_name: string;
  email: string;
  role: "owner" | "manager";
}

export interface Studio {
  id: Uuid;
  name: string;
  /** Code a coach types in the app to join the studio, e.g. "BELL-4821". */
  code: string;
  city: string;
  address: string;
  styles: DanceStyle[];
  /** Class tags shown on the studio profile, e.g. ["Latin", "Ballroom", "Juniors"]. */
  class_tags: string[];
  owner: StudioMember;
  manager: StudioMember | null;
  /** First day of the month the dashboard shows. */
  month: IsoDate;
  /** "Today" for the demo, so relative dates stay stable. */
  as_of: IsoDate;
  /** Average monthly spend per student in GBP. Null when the owner has not set it. */
  avg_spend_per_student_gbp: number | null;
  /** What a group class costs a student, for the class idea's revenue. Null when not set. */
  group_class_price_gbp?: number | null;
}

export interface PlanState {
  tier: PlanTier;
  /** Set while a Studio Pro trial runs. */
  trial_ends_at: IsoDate | null;
  trial_days_left: number | null;
  active_students: number;
}

// ---------------------------------------------------------------- coaches

interface CoachRowBase {
  id: Uuid;
  full_name: string;
  pronouns: Pronouns;
  /** When the coach joined the studio. */
  coach_since: IsoDate;
  styles: DanceStyle[];
  /** Free-text group the coach focuses on, e.g. "juniors". */
  focus_group: string | null;
  student_count: number;
  lesson_count: number;
  /** Lessons this period minus last period. Null when there is nothing to compare. */
  lesson_delta: number | null;
  readiness_delta_pts: number | null;
  /** Average readiness of the coach's students, 0–100. An aggregate, allowed for private coaches. */
  avg_readiness: number | null;
  /** Null for a private coach with fewer than 3 students. */
  behind_count: number | null;
}

export interface SharingCoachRow extends CoachRowBase {
  sharing: "shares_details";
  /** Date-time of the coach's last lesson. Never given for a private coach. */
  last_lesson_at: IsoDate | null;
}

/** A private coach: numbers, never people. No lesson dates. */
export interface PrivateCoachRow extends CoachRowBase {
  sharing: "private";
}

export type CoachRow = SharingCoachRow | PrivateCoachRow;

// ---------------------------------------------------------------- students

export interface NamedStudentRow {
  kind: "named";
  id: Uuid;
  full_name: string;
  style: DanceStyle;
  /** Not recorded yet in the app: null for live studios. */
  level: string | null;
  coach_id: Uuid;
  coach_name: string;
  /** 0–100. Null while the student has no released lesson to work on. */
  readiness: number | null;
  /** Lessons this month. */
  lesson_count: number;
  last_lesson_at: IsoDate | null;
  last_practice_at: IsoDate | null;
  is_minor: boolean;
}

/** All students of one private coach, folded into a single counted line. */
export interface PrivateStudentGroupRow {
  kind: "private_group";
  coach_id: Uuid;
  coach_name: string;
  coach_styles: DanceStyle[];
  student_count: number;
  /** Null when the coach has fewer than 3 students, so nobody can be recognised. */
  behind_count: number | null;
  lesson_count: number;
}

export type StudentRow = NamedStudentRow | PrivateStudentGroupRow;

// ---------------------------------------------------------------- notifications

export type NotificationCategory = "students" | "coaches" | "competitions" | "studio";

export interface StudioNotification {
  id: Uuid;
  category: NotificationCategory;
  title: string;
  body: string;
  created_at: IsoDate;
  read: boolean;
  /** Shown locked on Studio Free. */
  pro_only: boolean;
  /** Where the row leads in the dashboard. */
  href: string | null;
}

export interface NotificationPrefs {
  email_to: string;
  email: { id: "weekly_summary" | "monthly_brief" | "follow_up" | "class_notices"; on: boolean; pro: boolean }[];
  /** Push from the InBetween app: set in the app, shown here only. */
  phone: { id: "falls_behind" | "competition_reminders" | "coach_changes"; on: boolean }[];
  quiet_hours: { from: string; to: string };
}

// ---------------------------------------------------------------- charts (view-model shapes)

export interface TrendPoint {
  /** ISO month, e.g. "2026-05-01". */
  month: IsoDate;
  value: number | null;
}

export interface TrendSeries {
  id: string;
  label: string;
  tone: "gold" | "muted" | "white";
  points: TrendPoint[];
}

/** 0 Low, 1 Medium, 2 High, 3 Peak. */
export type HeatLevel = 0 | 1 | 2 | 3;

// ---------------------------------------------------------------- overview

/** ISO weekday: 1 = Monday … 7 = Sunday. */
export type IsoWeekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface PracticeHeatmap {
  /** Start hour of each time slot, 24 h clock, e.g. [9, 12, 15, 18, 21]. */
  slot_hours: number[];
  days: IsoWeekday[];
  /** levels[slot][day], 0 Low … 3 Peak. */
  levels: HeatLevel[][];
  /** The busiest window, used for the sentence under the heatmap. Null when there is no clear peak. */
  busiest: { from_day: IsoWeekday; to_day: IsoWeekday; from_hour: number; to_hour: number } | null;
}

export interface Overview {
  month: IsoDate;
  /** Average readiness of all students, 0–100. Null with fewer than 3 students to average. */
  readiness: number | null;
  /** Points versus the previous month. Null when there is no previous month. */
  readiness_delta_pts: number | null;
  students_total: number;
  students_behind: number;
  /** Behind students who have had no follow-up yet. */
  students_to_follow_up: number;
  lesson_count: number;
  lesson_delta: number | null;
  corrections_fixed: number;
  corrections_given: number;
  heatmap: PracticeHeatmap;
  /** Monthly studio readiness, oldest first. */
  trend: TrendPoint[];
}

// ---------------------------------------------------------------- new studio

export interface StudioCoachInvite {
  id: Uuid;
  full_name: string;
  email: string;
  status: "joined" | "pending";
  styles: DanceStyle[];
  sharing: SharingMode | null;
  lesson_count: number;
  joined_at: IsoDate | null;
  invited_at: IsoDate;
}

export interface Onboarding {
  lessons_recorded: number;
  /** Lessons needed before numbers appear. */
  lessons_needed: number;
  coaches: StudioCoachInvite[];
  /** Coaches the owner planned to invite in total. */
  coaches_planned: number;
  students_joined: number;
  privacy_reviewed: boolean;
}

// ---------------------------------------------------------------- competitions

export interface CompetitionEvent {
  id: Uuid;
  name: string;
  date: IsoDate;
  couples_entered: number;
}

/** A couple entered by a coach who shares details. */
export interface CompetitionEntry {
  id: Uuid;
  /** "Nora P. & Callum R." */
  couple: string;
  category: string;
  readiness: number;
  /** One focus topic before the event, e.g. "jive kicks from the knee". */
  focus: string;
}

// ---------------------------------------------------------------- coach detail

export interface CorrectedTopic {
  dance: string;
  topic: string;
  times: number;
  students: number;
}

export interface SharingCoachDetail extends SharingCoachRow {
  ready_count: number;
  corrections_fixed: number;
  corrections_given: number;
  studio_readiness: number | null;
  studio_corrections_pct: number;
  trend: TrendPoint[];
  studio_trend: TrendPoint[];
  /** Most corrected topics this month (sensitive: lesson content). */
  most_corrected: CorrectedTopic[];
  students: NamedStudentRow[];
  next_event: CompetitionEvent | null;
  entries: CompetitionEntry[];
}

/** A private coach: totals only, never people, never lesson content or dates. */
export interface PrivateCoachDetail extends PrivateCoachRow {
  studio_readiness: number | null;
  next_event: CompetitionEvent | null;
  /** Couples this coach entered for next_event. Counted, never named. */
  couples_entered: number;
}

export type CoachDetail = SharingCoachDetail | PrivateCoachDetail;

export interface PendingCoachInvite {
  id: Uuid;
  email: string;
  invited_at: IsoDate;
}

// ---------------------------------------------------------------- student detail

export type FocusState = "stalled" | "improving" | "returning";

export interface FocusArea {
  id: Uuid;
  dance: string;
  topic: string;
  since: IsoDate;
  state: FocusState;
  /** For "stalled": weeks without progress. */
  weeks: number | null;
}

export interface StudentDetail extends NamedStudentRow {
  pronouns: Pronouns;
  readiness_delta_pts: number | null;
  practice_sessions: number;
  practice_delta: number | null;
  trend: TrendPoint[];
  /** Lessons missed in a row, most recent first. 0 when none. */
  skipped_lessons: number;
  /** Shared only because the coach shares details (sensitive). */
  focus_areas: FocusArea[];
  next_event: CompetitionEvent | null;
  entered_next_event: boolean;
  next_studio_event: CompetitionEvent | null;
}

/** Students counted across the studio, private coaches included (counts only). */
export interface StudentStats {
  total: number;
  named: number;
  private: number;
  ready: number;
  on_track: number;
  behind: number;
}

// ---------------------------------------------------------------- insights (Studio Pro)

/** A suggested theme for the next group class of one type (style · level). */
export interface ClassTheme {
  id: Uuid;
  style: DanceStyle;
  level: string;
  /** What the last class of this type worked on. */
  last_class: string | null;
  /** Suggested theme. Null until enough classes of this type exist. */
  next_class: string | null;
  also_strong: { topic: string; students: number } | null;
  /** Students with this focus point active today. */
  students: number;
  classes_recorded: number;
  classes_needed: number;
}

/** A line in "People to act on". A private coach's students are one counted line. */
export type ActRow =
  | { kind: "named"; student_id: Uuid; full_name: string; coach_id: Uuid; coach_name: string; metric: string }
  | { kind: "private_group"; coach_id: Uuid; count: number; metric: string };

export interface ReturningCorrections {
  styles: DanceStyle[];
  categories: string[];
  /** values[style][category]: returning corrections per 10 lessons. */
  values: number[][];
  top: { style: DanceStyle; category: string; delta_vs_prev: number } | null;
}

export interface InsightsNext {
  tab: "next";
  follow_up_days: number;
  attended_sessions: number;
  classes: ClassTheme[];
  people: { no_practice: ActRow[]; corrections_returning: ActRow[]; fewer_lessons: ActRow[] };
  returning: ReturningCorrections;
}

export interface InsightsMonth {
  tab: "month";
  next_brief_on: IsoDate;
  /** Students acted on last month, and how many came back. */
  acted: number;
  came_back: number;
  /** came_back × average spend per student. Null when the average spend is not set. */
  kept_monthly_gbp: number | null;
  avg_spend_gbp: number | null;
  /** Null until 3 students share the same correction. */
  class_idea: {
    dance: string;
    topic: string;
    style: DanceStyle;
    level: string;
    weeks_running: number;
    students_in_level: number;
    students_across: number;
    /** Null when the studio has not set its group class price. */
    price_per_class_gbp: number | null;
    classes_per_month: number;
    min_students: number;
    max_students: number;
  } | null;
  /** Each coach vs their own 3-month average of lessons, in %. */
  capacity: { coach_id: Uuid; full_name: string; pronouns: Pronouns; private: boolean; pct: number }[];
  /** Null while the studio has no upcoming event. */
  bootcamp: { event: CompetitionEvent; couples: number; shared: { topic: string; couples: number }[] } | null;
}

export type Insights = InsightsNext | InsightsMonth;

// ---------------------------------------------------------------- competitions page

export type CompetitionRow =
  | (CompetitionEntry & { kind: "named"; coach_id: Uuid; coach_name: string })
  | { kind: "private_group"; coach_id: Uuid; count: number };

/** An event in the list that manages entries. */
export interface CompetitionEventRow extends CompetitionEvent {
  past: boolean;
}

/** An entry as the studio manages it (couples of coaches who share only). */
export interface ManagedEntry {
  id: Uuid;
  student_a: Uuid;
  student_b: Uuid | null;
  couple: string;
  category: string;
  reached_final: boolean | null;
}

export interface Competitions {
  next_event: CompetitionEvent;
  alert_open: boolean;
  rows: CompetitionRow[];
  /** Past events: share of entered couples who reached a final. */
  finals: { event: string; finalists: number; entered: number }[];
  /** The corrections couples worked most in the 30 days before the last event. */
  worked_most: string[];
  upcoming: (CompetitionEvent & { entries_final: boolean })[];
  /**
   * Results by student (CP-ST-Results): the last competition with a result, as each
   * dancer entered it. Every student by name, also when the coach keeps lessons
   * private. Place, round and whether marks were added; never feelings or words.
   * Absent until the app sends competition results.
   */
  results?: StudentResults | null;
}

export interface StudentResult {
  id: Uuid;
  /** "Nora P. & Callum R." */
  couple: string;
  category: string;
  coach_id: Uuid;
  coach_name: string;
  /** The coach keeps lessons private: the result still shows by name. */
  coach_private: boolean;
  /** Optional in the dancer's debrief: null when not given. */
  place: number | null;
  of: number | null;
  /** "Final", "Semi-final", "Quarter-final", "1st round"… */
  round: string;
  marks_added: boolean;
}

export interface StudentResults {
  event: string;
  date: IsoDate;
  rows: StudentResult[];
}

// ---------------------------------------------------------------- Ask InBetween

export type ChatBlock =
  | { type: "text"; strong: string; text: string }
  | { type: "bars"; title: string; tone: "bad" | "neutral"; rows: { label: string; value: number; total: number; private: boolean }[] }
  | { type: "students"; title: string; href: string; students: { id: Uuid; full_name: string; readiness: number }[] }
  | { type: "days"; title: string; days: { label: string; value: number; level: HeatLevel; peak: boolean }[]; note: string; note_strong: string }
  | { type: "tiles"; tiles: { value: number; label: string }[] };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  /** User messages: the question. */
  text?: string;
  blocks?: ChatBlock[];
  /** "From: 62 students · 4 coaches · Oct 2026" */
  source?: string;
  followup?: { text: string; tag: string; href: string };
}

export interface Chat {
  id: string;
  title: string;
  started_at: IsoDate;
  scope: string;
  messages: ChatMessage[];
  /** True for the sample conversation shown on Studio Free. Not the studio's data. */
  example: boolean;
}

export interface AskContext {
  suggestions: string[];
  /** Fixture answers to the suggested questions (demo). */
  answers: Record<string, ChatMessage>;
  /** Answer to any other question (demo). */
  fallback: ChatMessage;
  recent: { id: string; title: string; at: IsoDate }[];
  sharing_coaches: string[];
  private_coaches: string[];
}

// ---------------------------------------------------------------- Studio Pro previews

/** Real counts shown on the locked Insights screen (DST-InsightsLocked). Aggregate only. */
export interface InsightsPreview {
  classes_with_theme: number;
  students_helped: number;
  to_follow_up: number;
  bootcamp_event: string | null;
  bootcamp_couples: number;
  sharing_coaches: number;
  total_coaches: number;
}

export type ChatSummary = AskContext["recent"][number];
