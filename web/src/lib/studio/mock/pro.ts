// Insights, Competitions and Ask InBetween fixtures (DST-Insights*, DST-Competitions,
// DST-AI, DST-AskLocked). Only data.ts imports this file.

import { MIN_CLASSES_FOR_THEME } from "../constants";
import type { AskContext, Chat, ChatMessage, Competitions, InsightsMonth, InsightsNext } from "../types";
import { BELLINI_COACHES, BELLINI_STUDENTS, COACH_IDS, EVENTS, PRIVATE_ENTRIES, UK_OPEN_ENTRIES } from "./people";

const student = (name: string) => BELLINI_STUDENTS.find((s) => s.full_name === name)!;
const coachName = (id: string) => BELLINI_COACHES.find((c) => c.id === id)!.full_name;

// ---------------------------------------------------------------- insights

export const INSIGHTS_NEXT: InsightsNext = {
  tab: "next",
  follow_up_days: 14,
  attended_sessions: 23,
  classes: [
    {
      id: "c1a55000-0001-4000-8000-000000000001",
      style: "latin",
      level: "Beginner",
      last_class: "Cha-cha · basic timing",
      next_class: "Samba · bounce & voltas",
      also_strong: { topic: "Cuban motion", students: 6 },
      students: 11,
      classes_recorded: 6,
      classes_needed: MIN_CLASSES_FOR_THEME,
    },
    {
      id: "c1a55000-0002-4000-8000-000000000002",
      style: "latin",
      level: "Intermediate",
      last_class: "Jive · kicks from the knee",
      next_class: "Rumba walk · weight transfer",
      also_strong: null,
      students: 9,
      classes_recorded: 5,
      classes_needed: MIN_CLASSES_FOR_THEME,
    },
    {
      id: "c1a55000-0003-4000-8000-000000000003",
      style: "ballroom",
      level: "Beginner",
      last_class: "Waltz · rise & fall basics",
      next_class: "Frame in Standard",
      also_strong: null,
      students: 8,
      classes_recorded: 4,
      classes_needed: MIN_CLASSES_FOR_THEME,
    },
    {
      id: "c1a55000-0004-4000-8000-000000000004",
      style: "ballroom",
      level: "Intermediate",
      last_class: "Frame in Standard",
      next_class: "Rise & fall in waltz",
      also_strong: null,
      students: 6,
      classes_recorded: 4,
      classes_needed: MIN_CLASSES_FOR_THEME,
    },
    {
      id: "c1a55000-0005-4000-8000-000000000005",
      style: "latin",
      level: "Advanced",
      last_class: null,
      next_class: null,
      also_strong: null,
      students: 0,
      classes_recorded: 1,
      classes_needed: MIN_CLASSES_FOR_THEME,
    },
  ],
  people: {
    no_practice: [
      { kind: "named", student_id: student("Ryan D.").id, full_name: "Ryan D.", coach_id: COACH_IDS.marco, coach_name: coachName(COACH_IDS.marco), metric: "16 days" },
      { kind: "private_group", coach_id: COACH_IDS.james, count: 1, metric: "15 days" },
    ],
    corrections_returning: [
      { kind: "named", student_id: student("Mia L.").id, full_name: "Mia L.", coach_id: COACH_IDS.marco, coach_name: coachName(COACH_IDS.marco), metric: "Rumba hip action, 3rd time" },
      { kind: "named", student_id: student("Kira S.").id, full_name: "Kira S.", coach_id: COACH_IDS.elena, coach_name: coachName(COACH_IDS.elena), metric: "Waltz natural turn, 3rd time" },
    ],
    fewer_lessons: [
      { kind: "named", student_id: student("Amara T.").id, full_name: "Amara T.", coach_id: COACH_IDS.sofia, coach_name: coachName(COACH_IDS.sofia), metric: "1 lesson, usually 3" },
      { kind: "named", student_id: student("Freya T.").id, full_name: "Freya T.", coach_id: COACH_IDS.elena, coach_name: coachName(COACH_IDS.elena), metric: "1 lesson, usually 2" },
      { kind: "private_group", coach_id: COACH_IDS.james, count: 1, metric: "Half the usual lessons" },
    ],
  },
  returning: {
    styles: ["latin", "ballroom"],
    categories: ["Technique", "Musicality", "Creativity", "Performance", "Partnering"],
    values: [
      [2.4, 1.1, 0.4, 0.9, 1.3],
      [1.6, 0.8, 0.3, 1.2, 1.9],
    ],
    top: { style: "latin", category: "Technique", delta_vs_prev: 0.6 },
  },
};

export const INSIGHTS_MONTH: Omit<InsightsMonth, "kept_monthly_gbp" | "avg_spend_gbp"> = {
  tab: "month",
  next_brief_on: "2026-11-01",
  acted: 5,
  came_back: 3,
  class_idea: {
    dance: "Samba",
    topic: "bounce & voltas",
    style: "latin",
    level: "Beginner",
    weeks_running: 3,
    students_in_level: 11,
    students_across: 17,
    price_per_class_gbp: 12,
    classes_per_month: 4,
    min_students: 8,
    max_students: 12,
  },
  capacity: [
    { coach_id: COACH_IDS.marco, full_name: "Marco Bellini", pronouns: "he", private: false, pct: 24 },
    { coach_id: COACH_IDS.elena, full_name: "Elena Petrova", pronouns: "she", private: false, pct: 6 },
    { coach_id: COACH_IDS.sofia, full_name: "Sofia Reyes", pronouns: "she", private: false, pct: -3 },
    { coach_id: COACH_IDS.james, full_name: "James Okoro", pronouns: "he", private: true, pct: 2 },
  ],
  bootcamp: {
    event: EVENTS.uk_open,
    couples: 7,
    shared: [
      { topic: "Frame in Standard", couples: 3 },
      { topic: "Rumba walk weight transfer", couples: 2 },
    ],
  },
};

// ---------------------------------------------------------------- competitions

export const COMPETITIONS: Competitions = {
  next_event: EVENTS.uk_open,
  alert_open: true,
  rows: [
    ...Object.entries(UK_OPEN_ENTRIES).flatMap(([coachId, entries]) =>
      entries.map((e) => ({ ...e, kind: "named" as const, coach_id: coachId, coach_name: coachName(coachId) })),
    ),
    ...Object.entries(PRIVATE_ENTRIES).map(([coachId, count]) => ({ kind: "private_group" as const, coach_id: coachId, count })),
  ],
  finals: [
    { event: "Spring Open", finalists: 4, entered: 12 },
    { event: "Summer Cup", finalists: 6, entered: 13 },
    { event: "Autumn Classic", finalists: 9, entered: 14 },
  ],
  worked_most: ["Rumba walk", "Jive speed"],
  upcoming: [
    { ...EVENTS.uk_open, entries_final: true },
    { ...EVENTS.kent, entries_final: true },
    { ...EVENTS.northern, entries_final: false },
  ],
  results: {
    event: "Autumn Classic",
    date: "2026-10-18",
    rows: (
      [
        ["Nora P. & Callum R.", "Adult Latin", "marco", 3, 24, "Final", true],
        ["Ava G. & Luca F.", "Adult Ballroom", "sofia", 5, 19, "Final", true],
        ["Emma K. & Ben S.", "Junior Ballroom", "elena", 9, 31, "Semi-final", false],
        ["Olivia F. & Max G.", "Youth Latin", "marco", 14, 28, "Quarter-final", true],
        ["Lily A. & Harry B.", "Adult Ballroom", "sofia", 2, 19, "Final", true],
        ["Sara C. & Daniel V.", "Junior Ballroom", "elena", 27, 31, "1st round", false],
        ["Grace T. & Noah W.", "Adult Latin", "james", 11, 24, "Semi-final", true],
      ] as const
    ).map(([couple, category, coach, place, of, round, marks], i) => ({
      id: `a07c1a55-000${i + 1}-4000-8000-00000000000${i + 1}`,
      couple,
      category,
      coach_id: COACH_IDS[coach],
      coach_name: coachName(COACH_IDS[coach]),
      coach_private: coach === "james",
      place,
      of,
      round,
      marks_added: marks,
    })),
  },
};

// ---------------------------------------------------------------- Ask InBetween

const marcoBehind = BELLINI_STUDENTS.filter((s) => s.coach_id === COACH_IDS.marco && s.readiness < 60).sort((a, b) => a.readiness - b.readiness);

const WHO_IS_BEHIND: ChatMessage = {
  id: "a-behind",
  role: "assistant",
  blocks: [
    { type: "text", strong: "14 of 62 students", text: "are behind this month (readiness below 60%), spread evenly across your 4 coaches." },
    {
      type: "bars",
      title: "Students behind, by coach",
      tone: "bad",
      rows: [
        { label: "Marco", value: 4, total: 18, private: false },
        { label: "Sofia", value: 3, total: 14, private: false },
        { label: "Elena", value: 4, total: 19, private: false },
        { label: "Private coach", value: 3, total: 11, private: true },
      ],
    },
    {
      type: "students",
      title: "Marco's students behind",
      href: `/studio/students?coach=${COACH_IDS.marco}&status=behind`,
      students: marcoBehind.map((s) => ({ id: s.id, full_name: s.full_name, readiness: s.readiness })),
    },
  ],
  source: "From: 62 students · 4 coaches · Oct 2026",
};

const BUSIEST: ChatMessage = {
  id: "a-busiest",
  role: "assistant",
  blocks: [
    {
      type: "text",
      strong: "Tuesday to Thursday, 18:00–21:00.",
      text: "That is when your students practise most in the app, about 3 in 10 of October's 443 sessions.",
    },
    {
      type: "days",
      title: "Evening practice, 18:00–21:00",
      days: [
        { label: "Mon", value: 54, level: 2, peak: false },
        { label: "Tue", value: 75, level: 3, peak: true },
        { label: "Wed", value: 76, level: 3, peak: true },
        { label: "Thu", value: 69, level: 3, peak: true },
        { label: "Fri", value: 46, level: 1, peak: false },
        { label: "Sat", value: 29, level: 1, peak: false },
        { label: "Sun", value: 11, level: 0, peak: false },
      ],
      note: "Students are already in the habit then:",
      note_strong: "a good slot for a group class.",
    },
  ],
  source: "From: 443 practice sessions · Oct 2026",
  followup: { text: "Which class should I open in that slot?", tag: "Class ideas", href: "/studio/insights?tab=month" },
};

const text = (id: string, strong: string, body: string, source: string): ChatMessage => ({
  id,
  role: "assistant",
  blocks: [{ type: "text", strong, text: body }],
  source,
});

export const ASK: AskContext = {
  suggestions: [
    "Who hasn't practised in 7 days?",
    "Which corrections keep coming back?",
    "Lessons per coach this month",
    "Which coach has the most students behind?",
    "When is the studio busiest?",
    "How many corrections were fixed?",
  ],
  answers: {
    "Who is behind right now?": WHO_IS_BEHIND,
    "Who is behind?": WHO_IS_BEHIND,
    "Which coach has the most students behind?": WHO_IS_BEHIND,
    "When is the studio busiest?": BUSIEST,
    "Busiest practice time": BUSIEST,
    "Best slot for a samba class": BUSIEST,
    "Who hasn't practised in 7 days?": text(
      "a-nopractice",
      "9 students",
      "haven't logged practice in 7 days. Six are with Marco and Elena; one is with a private coach and is counted only.",
      "From: 443 practice sessions · Oct 2026",
    ),
    "Which corrections keep coming back?": text(
      "a-returning",
      "Latin technique.",
      "2.4 returning corrections per 10 lessons, up 0.6 vs September. In Ballroom, partnering comes back most (1.9).",
      "From: 154 lessons · Oct 2026",
    ),
    "Lessons per coach this month": {
      id: "a-lessons",
      role: "assistant",
      blocks: [
        { type: "text", strong: "154 lessons", text: "in October, 12 more than September." },
        {
          type: "bars",
          title: "Lessons by coach",
          tone: "neutral",
          rows: BELLINI_COACHES.map((c) => ({
            label: c.sharing === "private" ? "Private coach" : c.full_name.split(" ")[0],
            value: c.lesson_count,
            total: 50,
            private: c.sharing === "private",
          })),
        },
      ],
      source: "From: 154 lessons · 4 coaches · Oct 2026",
    },
    "How many corrections were fixed?": text("a-fixed", "118 of 312", "corrections given in October are fixed (38%). Marco's students fix the most: 42%.", "From: 312 corrections · Oct 2026"),
    "Busiest coach": text("a-coach", "Marco,", "with 24% more lessons than his own 3-month average. The other coaches are within 6%.", "From: 154 lessons · Oct 2026"),
    "Coach load": text("a-coach2", "Marco,", "with 24% more lessons than his own 3-month average. The other coaches are within 6%.", "From: 154 lessons · Oct 2026"),
    "Who is ready for the UK Open?": text(
      "a-ukopen",
      "4 of 7 couples",
      "are at 70% or more. Two are below 60% (one with Sofia, one with Elena); one couple is with a private coach and is counted only.",
      "From: 7 couples · UK Open entries",
    ),
  },
  fallback: text(
    "a-fallback",
    "Demo answer.",
    "In the demo, InBetween answers the suggested questions only. With your studio connected, it answers from studio totals; private coaches stay counts.",
    "From: demo data",
  ),
  recent: [
    { id: "chat-1", title: "Who is behind right now?", at: "2026-10-25" },
    { id: "chat-2", title: "Practice after the Autumn Classic", at: "2026-10-23" },
    { id: "chat-3", title: "Lessons per coach in September", at: "2026-10-19" },
    { id: "chat-4", title: "Most-corrected dances this month", at: "2026-10-14" },
    { id: "chat-5", title: "Juniors' readiness by coach", at: "2026-10-08" },
  ],
  sharing_coaches: BELLINI_COACHES.filter((c) => c.sharing === "shares_details").map((c) => c.full_name),
  private_coaches: BELLINI_COACHES.filter((c) => c.sharing === "private").map((c) => c.full_name),
};

export const CURRENT_CHAT: Chat = {
  id: "chat-1",
  title: "Who is behind right now?",
  started_at: "2026-10-25T09:41:00Z",
  scope: "All coaches",
  example: false,
  messages: [
    { id: "q1", role: "user", text: "Who is behind right now?" },
    WHO_IS_BEHIND,
    { id: "q2", role: "user", text: "When is the studio busiest?" },
    BUSIEST,
  ],
};

/** The sample conversation shown on Studio Free: a made-up studio of 48 students. */
export const EXAMPLE_CHAT: Chat = {
  id: "example",
  title: "Sample studio of 48 students",
  started_at: "2026-10-25T09:00:00Z",
  scope: "All coaches",
  example: true,
  messages: [
    { id: "eq1", role: "user", text: "Who hasn't practised in the last 7 days?" },
    {
      id: "ea1",
      role: "assistant",
      blocks: [
        {
          type: "text",
          strong: "9 of 48 students",
          text: "haven't logged practice since last Sunday. Most are with two coaches, so a short message from each of them may be enough.",
        },
        {
          type: "bars",
          title: "No practice in 7 days, by coach",
          tone: "neutral",
          rows: [
            { label: "Coach A", value: 4, total: 15, private: false },
            { label: "Coach B", value: 3, total: 12, private: false },
            { label: "Coach C", value: 1, total: 13, private: false },
            { label: "Private coach", value: 1, total: 8, private: true },
          ],
        },
      ],
    },
    { id: "eq2", role: "user", text: "Which group class should I open next?" },
    {
      id: "ea2",
      role: "assistant",
      blocks: [
        {
          type: "text",
          strong: "Waltz rise & fall.",
          text: "Students are working on it in private lessons with three coaches, and there is no group class for it this term. Weekday evenings are when they already practise.",
        },
        {
          type: "tiles",
          tiles: [
            { value: 12, label: "students on it" },
            { value: 3, label: "coaches" },
            { value: 0, label: "group classes" },
          ],
        },
      ],
    },
  ],
};
