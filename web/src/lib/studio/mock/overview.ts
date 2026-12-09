// Overview fixtures (DST-Overview, DST-NewStudio). Only data.ts imports this file.

import type { Onboarding, Overview } from "../types";

export const BELLINI_OVERVIEW: Overview = {
  month: "2026-10-01",
  readiness: 64,
  readiness_delta_pts: 5,
  students_total: 62,
  students_behind: 14,
  students_to_follow_up: 7,
  lesson_count: 154,
  lesson_delta: 12,
  corrections_fixed: 118,
  corrections_given: 312,
  heatmap: {
    slot_hours: [9, 12, 15, 18, 21],
    days: [1, 2, 3, 4, 5, 6, 7],
    levels: [
      [0, 0, 1, 0, 0, 2, 1],
      [1, 0, 1, 1, 1, 2, 2],
      [1, 1, 1, 1, 0, 1, 1],
      [2, 3, 3, 3, 2, 1, 0],
      [1, 2, 2, 2, 1, 0, 0],
    ],
    busiest: { from_day: 2, to_day: 4, from_hour: 18, to_hour: 21 },
  },
  trend: [
    { month: "2026-05-01", value: 49 },
    { month: "2026-06-01", value: 52 },
    { month: "2026-07-01", value: 50 },
    { month: "2026-08-01", value: 55 },
    { month: "2026-09-01", value: 59 },
    { month: "2026-10-01", value: 64 },
  ],
};

export const KINGSWAY_ONBOARDING: Onboarding = {
  lessons_recorded: 0,
  lessons_needed: 3,
  coaches_planned: 3,
  students_joined: 0,
  privacy_reviewed: false,
  coaches: [
    {
      id: "c0b2e6d3-0001-4c8a-9f00-000000000001",
      full_name: "Claire Dubois",
      email: "claire@demo.useinbetween.com",
      status: "joined",
      styles: ["latin"],
      sharing: "shares_details",
      lesson_count: 0,
      joined_at: "2026-10-25",
      invited_at: "2026-10-25",
    },
    {
      id: "c0b2e6d3-0002-4c8a-9f00-000000000002",
      full_name: "Hugo Laurent",
      email: "hugo.laurent@demo.useinbetween.com",
      status: "pending",
      styles: ["ballroom"],
      sharing: null,
      lesson_count: 0,
      joined_at: null,
      invited_at: "2026-10-25",
    },
    {
      id: "c0b2e6d3-0003-4c8a-9f00-000000000003",
      full_name: "Inès Bernard",
      email: "ines.bernard@demo.useinbetween.com",
      status: "pending",
      styles: [],
      sharing: null,
      lesson_count: 0,
      joined_at: null,
      invited_at: "2026-10-25",
    },
  ],
};

/** Suggested questions. Later generated from the studio's own numbers. */
export const ASK_SUGGESTIONS = {
  established: ["Who is behind?", "Best slot for a samba class", "Busiest coach"],
  new: ["Who is behind?", "Busiest practice time", "Coach load"],
};
