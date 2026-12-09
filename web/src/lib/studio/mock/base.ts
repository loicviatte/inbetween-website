// Fixtures for the studio dashboard. Only src/lib/studio/data.ts may import this folder.
// Values follow the brief's reference dataset (Bellini Dance Studio, October 2026).
// Emails use @demo.useinbetween.com (AGENTS.md rule 5).

import type { NotificationPrefs, PlanState, Studio, StudioNotification } from "../types";
import { AS_OF } from "./people";

export const BELLINI: Studio = {
  id: "5b0c2f9e-1d4a-4e57-9a51-0f3c8b1e2a01",
  name: "Bellini Dance Studio",
  code: "BELL-4821",
  city: "London",
  address: "12 Camden Road, London NW1",
  styles: ["latin", "ballroom", "ten_dance"],
  class_tags: ["Latin", "Ballroom", "10-dance", "Juniors"],
  owner: {
    id: "a1f0c3d2-7b6e-4f1a-8c2d-3e4f5a6b7c01",
    full_name: "Laura Bellini",
    email: "laura@demo.useinbetween.com",
    role: "owner",
  },
  manager: {
    id: "a1f0c3d2-7b6e-4f1a-8c2d-3e4f5a6b7c02",
    full_name: "Clara Moss",
    email: "clara.moss@demo.useinbetween.com",
    role: "manager",
  },
  month: "2026-10-01",
  as_of: AS_OF,
  avg_spend_per_student_gbp: 190,
};

export const KINGSWAY: Studio = {
  id: "5b0c2f9e-1d4a-4e57-9a51-0f3c8b1e2a02",
  name: "Kingsway Dance Academy",
  code: "KING-1307",
  city: "Manchester",
  address: "",
  styles: ["latin", "ballroom"],
  class_tags: ["Latin", "Ballroom"],
  owner: {
    id: "a1f0c3d2-7b6e-4f1a-8c2d-3e4f5a6b7c03",
    full_name: "Claire Dubois",
    email: "claire@demo.useinbetween.com",
    role: "owner",
  },
  manager: null,
  month: "2026-10-01",
  as_of: AS_OF,
  avg_spend_per_student_gbp: null,
};

export const PLAN_FREE: PlanState = {
  tier: "studio_free",
  trial_ends_at: null,
  trial_days_left: null,
  active_students: 62,
};

export const PLAN_PRO_TRIAL: PlanState = {
  tier: "studio_pro",
  trial_ends_at: "2026-11-08",
  trial_days_left: 14,
  active_students: 62,
};

export const PLAN_NEW: PlanState = {
  tier: "studio_free",
  trial_ends_at: null,
  trial_days_left: null,
  active_students: 0,
};

const n = (
  i: number,
  category: StudioNotification["category"],
  title: string,
  body: string,
  created_at: string,
  read: boolean,
  pro_only: boolean,
  href: string | null,
): StudioNotification => ({ id: `e1000000-0000-4000-8000-${String(i).padStart(12, "0")}`, category, title, body, created_at, read, pro_only, href });

/** The last 30 days: 12 notifications, 4 unread (DST-Notifications). */
export const BELLINI_NOTIFICATIONS: StudioNotification[] = [
  n(1, "students", "3 students haven't practised in 7 days", "Ryan D. with Marco and 2 more", "2026-10-25T09:40:00Z", false, false, "/studio/students?status=behind"),
  n(2, "competitions", "UK Open is in 20 days", "14 Nov · 7 couples entered", "2026-10-25T09:00:00Z", false, false, "/studio/competitions"),
  n(3, "competitions", "UK Open bootcamp: 7 couples share 2 corrections", "See the corrections to plan a workshop, with Studio Pro", "2026-10-25T09:00:00Z", false, true, "/studio/insights?tab=month"),
  n(4, "coaches", "Sofia Reyes accepted your request to share lesson details", "Names and readiness now show for her 14 students", "2026-10-23T15:00:00Z", false, false, "/studio/coaches/c0a1e5d2-0002-4b7a-9f00-000000000002"),
  n(5, "students", "Mia L. is behind with Marco", "Readiness 52% · skipped the last 2 lessons", "2026-10-22T10:00:00Z", true, false, "/studio/students/d1000000-0000-4000-8000-000000000017"),
  n(6, "coaches", "Elena Petrova shared details for 2 new juniors", "Elena now has 19 students", "2026-10-21T10:00:00Z", true, false, "/studio/coaches/c0a1e5d2-0003-4b7a-9f00-000000000003"),
  n(7, "students", "7 students to follow up", "See who and the next step, with Studio Pro", "2026-10-20T10:00:00Z", true, true, "/studio/insights"),
  n(8, "coaches", "Marco Bellini is your busiest coach this month", "46 lessons in October · readiness 68%", "2026-10-19T10:00:00Z", true, false, "/studio/coaches/c0a1e5d2-0001-4b7a-9f00-000000000001"),
  n(9, "competitions", "Autumn Classic results added", "9 of 14 couples reached a final", "2026-10-12T10:00:00Z", true, false, "/studio/competitions"),
  n(10, "coaches", "James Okoro keeps lesson details private", "His 11 students count in totals, as numbers only", "2026-10-03T10:00:00Z", true, false, "/studio/coaches/c0a1e5d2-0004-4b7a-9f00-000000000004"),
  n(11, "studio", "Your September recap is ready", "Readiness 59% · 142 lessons", "2026-10-01T08:00:00Z", true, false, "/studio"),
  n(12, "studio", "You are on Studio Free", "Pro is 14 days free, then £49/month", "2026-10-01T08:00:00Z", true, false, "/studio/plans"),
];

export const BELLINI_NOTIFICATION_PREFS: NotificationPrefs = {
  email_to: "laura@demo.useinbetween.com",
  email: [
    { id: "weekly_summary", on: true, pro: false },
    { id: "monthly_brief", on: true, pro: true },
    { id: "follow_up", on: false, pro: true },
    { id: "class_notices", on: true, pro: true },
  ],
  phone: [
    { id: "falls_behind", on: true },
    { id: "competition_reminders", on: true },
    { id: "coach_changes", on: false },
  ],
  quiet_hours: { from: "21:30", to: "08:00" },
};
