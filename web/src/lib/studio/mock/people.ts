// Coaches, students and competitions of Bellini Dance Studio (October 2026).
// Only data.ts imports this file. All names are invented ("First L." as in the
// references); emails use @demo.useinbetween.com.
//
// The numbers add up to the reference screens:
// - 62 students: 51 named (Marco 18, Sofia 14, Elena 19) + 11 with James (private).
// - Ready 27 / On track 21 / Behind 14 across the studio (James: 5 / 3 / 3, counted only).
// - Average readiness Marco 68, Sofia 66, Elena 63, James 57 → studio 64.
// - Lessons Marco 46, Sofia 38, Elena 41, James 29 → 154 (+12 vs September).

import type {
  CoachRow,
  CompetitionEntry,
  CompetitionEvent,
  CorrectedTopic,
  DanceStyle,
  FocusArea,
  NamedStudentRow,
  PendingCoachInvite,
  Pronouns,
  StudentDetail,
  TrendPoint,
} from "../types";

export const AS_OF = "2026-10-25T18:00:00Z";
const MONTHS = ["2026-05-01", "2026-06-01", "2026-07-01", "2026-08-01", "2026-09-01", "2026-10-01"];
const trend = (values: number[]): TrendPoint[] => values.map((value, i) => ({ month: MONTHS[i], value }));

export const COACH_IDS = {
  marco: "c0a1e5d2-0001-4b7a-9f00-000000000001",
  sofia: "c0a1e5d2-0002-4b7a-9f00-000000000002",
  elena: "c0a1e5d2-0003-4b7a-9f00-000000000003",
  james: "c0a1e5d2-0004-4b7a-9f00-000000000004",
} as const;

export const STUDIO_TREND = trend([49, 52, 50, 55, 59, 64]);

// ---------------------------------------------------------------- competitions

export const EVENTS: Record<"uk_open" | "kent" | "northern", CompetitionEvent> = {
  uk_open: { id: "e0c1a2b3-0001-4d5e-8f00-000000000001", name: "UK Open", date: "2026-11-14", couples_entered: 7 },
  kent: { id: "e0c1a2b3-0002-4d5e-8f00-000000000002", name: "Kent Winter Open", date: "2026-12-06", couples_entered: 4 },
  northern: { id: "e0c1a2b3-0003-4d5e-8f00-000000000003", name: "Northern Star", date: "2027-01-17", couples_entered: 2 },
};

const entry = (n: number, couple: string, category: string, readiness: number, focus: string): CompetitionEntry => ({
  id: `f0d1e2a3-000${n}-4b5c-8d00-00000000000${n}`,
  couple,
  category,
  readiness,
  focus,
});

export const UK_OPEN_ENTRIES: Record<string, CompetitionEntry[]> = {
  [COACH_IDS.marco]: [
    entry(1, "Nora P. & Callum R.", "Adult Latin", 82, "jive kicks from the knee"),
    entry(2, "Olivia F. & Max G.", "Youth Latin", 64, "rumba walk weight transfer"),
  ],
  [COACH_IDS.sofia]: [
    entry(3, "Ava G. & Luca F.", "Adult Ballroom", 76, "rise and fall in waltz"),
    entry(4, "Lily A. & Harry B.", "Adult Ballroom", 58, "frame in Standard"),
  ],
  [COACH_IDS.elena]: [
    entry(5, "Emma K. & Ben S.", "Junior Ballroom", 71, "head line in tango"),
    entry(6, "Sara C. & Daniel V.", "Junior Ballroom", 41, "frame in Standard"),
  ],
};
/** James enters 1 couple; private, so only the count exists. */
export const PRIVATE_ENTRIES: Record<string, number> = { [COACH_IDS.james]: 1 };

// ---------------------------------------------------------------- coaches

export const BELLINI_COACHES: CoachRow[] = [
  {
    id: COACH_IDS.marco,
    full_name: "Marco Bellini",
    pronouns: "he",
    coach_since: "2023-03-01",
    styles: ["latin"],
    focus_group: null,
    student_count: 18,
    lesson_count: 46,
    lesson_delta: 6,
    readiness_delta_pts: 4,
    avg_readiness: 68,
    behind_count: 4,
    sharing: "shares_details",
    last_lesson_at: "2026-10-25T16:00:00Z",
  },
  {
    id: COACH_IDS.sofia,
    full_name: "Sofia Reyes",
    pronouns: "she",
    coach_since: "2022-09-01",
    styles: ["ballroom"],
    focus_group: null,
    student_count: 14,
    lesson_count: 38,
    lesson_delta: 4,
    readiness_delta_pts: 3,
    avg_readiness: 66,
    behind_count: 3,
    sharing: "shares_details",
    last_lesson_at: "2026-10-24T17:00:00Z",
  },
  {
    id: COACH_IDS.james,
    full_name: "James Okoro",
    pronouns: "he",
    coach_since: "2025-01-01",
    styles: ["latin", "ten_dance"],
    focus_group: null,
    student_count: 11,
    lesson_count: 29,
    lesson_delta: -1,
    readiness_delta_pts: -1,
    avg_readiness: 57,
    behind_count: 3,
    sharing: "private",
  },
  {
    id: COACH_IDS.elena,
    full_name: "Elena Petrova",
    pronouns: "she",
    coach_since: "2024-01-01",
    styles: ["ballroom"],
    focus_group: "juniors",
    student_count: 19,
    lesson_count: 41,
    lesson_delta: 3,
    readiness_delta_pts: 2,
    avg_readiness: 63,
    behind_count: 4,
    sharing: "shares_details",
    last_lesson_at: "2026-10-25T15:00:00Z",
  },
];

export const COACH_EXTRA: Record<
  string,
  { ready: number; fixed: number; given: number; trend: TrendPoint[]; topics: CorrectedTopic[] }
> = {
  [COACH_IDS.marco]: {
    ready: 8,
    fixed: 41,
    given: 98,
    trend: trend([55, 58, 57, 61, 64, 68]),
    topics: [
      { dance: "Rumba", topic: "walk weight transfer", times: 14, students: 9 },
      { dance: "Jive", topic: "kicks from the knee", times: 11, students: 7 },
      { dance: "Cha-cha", topic: "chassé timing", times: 9, students: 6 },
      { dance: "Samba", topic: "bounce action", times: 8, students: 6 },
      { dance: "Basics", topic: "posture & frame", times: 6, students: 5 },
    ],
  },
  [COACH_IDS.sofia]: {
    ready: 6,
    fixed: 30,
    given: 80,
    trend: trend([58, 60, 61, 62, 63, 66]),
    topics: [
      { dance: "Waltz", topic: "rise and fall", times: 12, students: 8 },
      { dance: "Foxtrot", topic: "feather step", times: 10, students: 6 },
      { dance: "Tango", topic: "head position", times: 8, students: 5 },
      { dance: "Quickstep", topic: "lock step", times: 7, students: 5 },
      { dance: "Basics", topic: "posture & frame", times: 5, students: 4 },
    ],
  },
  [COACH_IDS.elena]: {
    ready: 8,
    fixed: 33,
    given: 90,
    trend: trend([55, 57, 56, 59, 61, 63]),
    topics: [
      { dance: "Waltz", topic: "natural turn", times: 13, students: 9 },
      { dance: "Quickstep", topic: "chassés", times: 10, students: 7 },
      { dance: "Tango", topic: "walks", times: 9, students: 6 },
      { dance: "Foxtrot", topic: "three step", times: 6, students: 5 },
      { dance: "Basics", topic: "frame", times: 6, students: 6 },
    ],
  },
};

/** James's 11 students, as the only thing a private coach gives: counts. */
/** Status of James's students, counted only (never per student). */
export const PRIVATE_STATUS = { ready: 5, on_track: 3, behind: 3 };

export const PRIVATE_GROUPS = [{ coach_id: COACH_IDS.james, student_count: 11, behind_count: 3, lesson_count: 29 }];

export const PENDING_INVITES: PendingCoachInvite[] = [
  { id: "a9b8c7d6-0001-4e5f-8a00-000000000001", email: "nina.k@demo.useinbetween.com", invited_at: "2026-10-22" },
];

// ---------------------------------------------------------------- students

// [name, coach, level, readiness, lessons in Oct, days since practice, Oct day of last lesson, pronouns]
type S = [string, keyof typeof COACH_IDS, string, number, number, number, number, Pronouns];

const RAW: S[] = [
  // Marco Bellini, Latin: 8 ready, 6 on track, 4 behind
  ["Anna K.", "marco", "Advanced", 86, 4, 0, 24, "she"],
  ["Lena V.", "marco", "Advanced", 83, 3, 1, 23, "she"],
  ["Daniel O.", "marco", "Advanced", 79, 3, 2, 22, "he"],
  ["Grace M.", "marco", "Intermediate", 77, 3, 1, 23, "she"],
  ["Felix B.", "marco", "Intermediate", 76, 3, 3, 21, "he"],
  ["Ruby S.", "marco", "Intermediate", 75, 3, 2, 22, "she"],
  ["Tom R.", "marco", "Intermediate", 74, 3, 0, 24, "he"],
  ["Ethan C.", "marco", "Beginner", 71, 3, 4, 20, "he"],
  ["Isla J.", "marco", "Intermediate", 69, 3, 1, 24, "she"],
  ["Oscar H.", "marco", "Beginner", 67, 2, 5, 19, "he"],
  ["Sam P.", "marco", "Intermediate", 65, 2, 2, 23, "they"],
  ["Maya D.", "marco", "Beginner", 66, 2, 4, 20, "she"],
  ["Leon K.", "marco", "Intermediate", 66, 3, 6, 18, "he"],
  ["Jack W.", "marco", "Beginner", 62, 2, 3, 21, "he"],
  ["Chloe H.", "marco", "Intermediate", 58, 2, 6, 23, "she"],
  ["Paul W.", "marco", "Beginner", 55, 2, 7, 20, "he"],
  ["Mia L.", "marco", "Intermediate", 52, 1, 9, 9, "she"],
  ["Ryan D.", "marco", "Beginner", 48, 2, 12, 22, "he"],
  // Sofia Reyes, Ballroom: 6 ready, 5 on track, 3 behind
  ["Lucas F.", "sofia", "Advanced", 81, 3, 1, 24, "he"],
  ["Elise T.", "sofia", "Advanced", 78, 3, 0, 24, "she"],
  ["Noel A.", "sofia", "Intermediate", 75, 3, 2, 23, "he"],
  ["Hazel W.", "sofia", "Intermediate", 73, 3, 1, 23, "she"],
  ["Arjun P.", "sofia", "Intermediate", 70, 3, 3, 22, "he"],
  ["Clara V.", "sofia", "Beginner", 70, 3, 2, 22, "she"],
  ["Iris N.", "sofia", "Intermediate", 67, 3, 3, 21, "she"],
  ["Mateo R.", "sofia", "Beginner", 64, 3, 4, 21, "he"],
  ["Jonah E.", "sofia", "Intermediate", 62, 3, 6, 19, "he"],
  ["Hana B.", "sofia", "Beginner", 61, 2, 5, 20, "she"],
  ["Leah Q.", "sofia", "Beginner", 60, 3, 5, 20, "she"],
  ["Victor L.", "sofia", "Beginner", 58, 3, 8, 18, "he"],
  ["Nadia K.", "sofia", "Beginner", 56, 2, 10, 15, "she"],
  ["Amara T.", "sofia", "Intermediate", 49, 1, 11, 12, "she"],
  // Elena Petrova, Ballroom juniors (minors): 8 ready, 7 on track, 4 behind
  ["Zoe W.", "elena", "Juniors", 78, 4, 2, 24, "she"],
  ["Kai D.", "elena", "Juniors", 73, 2, 1, 23, "he"],
  ["Priya N.", "elena", "Juniors", 72, 3, 1, 24, "she"],
  ["Theo B.", "elena", "Juniors", 72, 2, 2, 23, "he"],
  ["Lily H.", "elena", "Juniors", 71, 2, 3, 22, "she"],
  ["Evie C.", "elena", "Juniors", 71, 2, 2, 22, "she"],
  ["Rowan F.", "elena", "Juniors", 70, 2, 1, 23, "they"],
  ["Poppy J.", "elena", "Juniors", 70, 2, 4, 21, "she"],
  ["Mila P.", "elena", "Juniors", 64, 2, 3, 21, "she"],
  ["Leo M.", "elena", "Juniors", 63, 3, 4, 22, "he"],
  ["Alfie N.", "elena", "Juniors", 63, 2, 5, 20, "he"],
  ["Ava S.", "elena", "Juniors", 62, 2, 4, 21, "she"],
  ["Finn O.", "elena", "Juniors", 61, 2, 6, 19, "he"],
  ["Jude A.", "elena", "Juniors", 60, 2, 5, 20, "he"],
  ["Esme L.", "elena", "Juniors", 60, 2, 6, 19, "she"],
  ["Kira S.", "elena", "Juniors", 52, 3, 3, 21, "she"],
  ["Freya T.", "elena", "Juniors", 49, 1, 10, 14, "she"],
  ["Archie W.", "elena", "Juniors", 47, 1, 9, 13, "he"],
  ["Noah G.", "elena", "Juniors", 44, 2, 8, 17, "he"],
];

const COACH_BY_KEY = {
  marco: BELLINI_COACHES[0],
  sofia: BELLINI_COACHES[1],
  james: BELLINI_COACHES[2],
  elena: BELLINI_COACHES[3],
};
const STYLE_BY_KEY: Record<keyof typeof COACH_IDS, DanceStyle> = {
  marco: "latin",
  sofia: "ballroom",
  elena: "ballroom",
  james: "latin",
};

function daysBefore(n: number): string {
  const d = new Date(AS_OF);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

const studentId = (i: number) => `d1000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;

/** Demo students always have a readiness and a level. */
export type DemoStudentRow = NamedStudentRow & { readiness: number; level: string };

export const BELLINI_STUDENTS: DemoStudentRow[] = RAW.map(([name, coach, level, readiness, lessons, practice, lessonDay], i) => ({
  kind: "named",
  id: studentId(i),
  full_name: name,
  style: STYLE_BY_KEY[coach],
  level,
  coach_id: COACH_IDS[coach],
  coach_name: COACH_BY_KEY[coach].full_name,
  readiness,
  lesson_count: lessons,
  last_lesson_at: `2026-10-${String(lessonDay).padStart(2, "0")}`,
  last_practice_at: daysBefore(practice),
  is_minor: coach === "elena",
}));

// ---------------------------------------------------------------- student detail

const MIA_ID = studentId(RAW.findIndex((r) => r[0] === "Mia L."));

/** Mia L. exactly as in DST-StudentDetail. */
const MIA_DETAIL = {
  readiness_delta_pts: -6,
  practice_sessions: 3,
  practice_delta: -5,
  trend: trend([54, 57, 59, 61, 58, 52]),
  skipped_lessons: 2,
  last_practice_at: "2026-10-16",
  focus_areas: [
    { id: "fa000000-0001-4000-8000-000000000001", dance: "Rumba", topic: "hip action", since: "2026-09-18", state: "stalled", weeks: 3 },
    { id: "fa000000-0001-4000-8000-000000000002", dance: "Cha-cha", topic: "timing", since: "2026-10-02", state: "improving", weeks: null },
    { id: "fa000000-0001-4000-8000-000000000003", dance: "Basics", topic: "posture", since: "2026-09-04", state: "returning", weeks: null },
  ] as FocusArea[],
};

/** A believable detail for every other named student, derived from their row. */
export function studentDetail(id: string): StudentDetail | null {
  const i = BELLINI_STUDENTS.findIndex((s) => s.id === id);
  if (i < 0) return null;
  const row = BELLINI_STUDENTS[i];
  const pronouns = RAW[i][7];
  const base = {
    ...row,
    pronouns,
    next_event: EVENTS.uk_open,
    entered_next_event: false,
    next_studio_event: EVENTS.kent,
  };
  if (id === MIA_ID) return { ...base, ...MIA_DETAIL };

  const r = row.readiness;
  const status = r >= 70 ? "ready" : r >= 60 ? "on_track" : "behind";
  const delta = status === "ready" ? 3 : status === "on_track" ? 1 : -4;
  const start = r - delta * 4 + (status === "behind" ? 6 : -2);
  const wiggle = [0, 1, -1, 1, 0, 0];
  const values = MONTHS.map((_, m) => (m === 5 ? r : Math.round(start + ((r - start) * m) / 5 + wiggle[m])));
  const topics = COACH_EXTRA[row.coach_id]?.topics ?? [];
  const pick = (k: number) => topics[(i + k) % Math.max(1, topics.length)];
  const focus: FocusArea[] = topics.length
    ? [
        { id: `fa${String(i).padStart(6, "0")}-0000-4000-8000-000000000001`, dance: pick(0).dance, topic: pick(0).topic, since: "2026-09-20", state: status === "behind" ? "stalled" : "improving", weeks: status === "behind" ? 3 : null },
        { id: `fa${String(i).padStart(6, "0")}-0000-4000-8000-000000000002`, dance: pick(1).dance, topic: pick(1).topic, since: "2026-10-06", state: "improving", weeks: null },
      ]
    : [];
  return {
    ...base,
    readiness_delta_pts: r - values[4],
    practice_sessions: row.lesson_count * 2 + (status === "ready" ? 3 : status === "on_track" ? 1 : 0),
    practice_delta: status === "ready" ? 2 : status === "on_track" ? 0 : -3,
    trend: trend(values),
    skipped_lessons: status === "behind" && row.lesson_count <= 1 ? 1 : 0,
    focus_areas: focus,
  };
}
