// Sample values for the component kit page ONLY. Not studio data: the real screens
// read everything through src/lib/studio/data.ts.

import type { HeatLevel, PracticeHeatmap, TrendSeries } from "@/lib/studio/types";

export const KIT_TREND: TrendSeries[] = [
  {
    id: "studio",
    label: "Studio",
    tone: "gold",
    points: [
      { month: "2026-05-01", value: 52 },
      { month: "2026-06-01", value: 55 },
      { month: "2026-07-01", value: 54 },
      { month: "2026-08-01", value: 57 },
      { month: "2026-09-01", value: 59 },
      { month: "2026-10-01", value: 64 },
    ],
  },
  {
    id: "coach",
    label: "Coach",
    tone: "muted",
    points: [
      { month: "2026-05-01", value: 58 },
      { month: "2026-06-01", value: 60 },
      { month: "2026-07-01", value: 61 },
      { month: "2026-08-01", value: 63 },
      { month: "2026-09-01", value: 65 },
      { month: "2026-10-01", value: 68 },
    ],
  },
];

export const KIT_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const KIT_SLOTS = ["Morning", "Midday", "Afternoon", "Evening", "Late"];
export const KIT_HEAT: HeatLevel[][] = [
  [0, 1, 1, 2, 1],
  [0, 0, 1, 3, 1],
  [1, 0, 1, 2, 2],
  [0, 1, 2, 3, 1],
  [0, 0, 1, 1, 0],
  [2, 3, 2, 1, 0],
  [1, 2, 1, 0, 0],
];

export const KIT_STYLES = ["Latin", "Ballroom"];
export const KIT_CATEGORIES = ["Technique", "Musicality", "Creativity", "Performance", "Partnering"];
export const KIT_INTENSITY: HeatLevel[][] = [
  [3, 1, 0, 2, 1],
  [2, 2, 0, 1, 3],
];

export const KIT_WEEK = [
  { id: "mon", label: "Mon", value: 41 },
  { id: "tue", label: "Tue", value: 58 },
  { id: "wed", label: "Wed", value: 63 },
  { id: "thu", label: "Thu", value: 77, highlight: true },
  { id: "fri", label: "Fri", value: 36 },
  { id: "sat", label: "Sat", value: 102 },
  { id: "sun", label: "Sun", value: 66 },
];

export const KIT_FAQ = [
  { id: "a", question: "Can the studio hear lesson audio?", answer: "No. The studio never sees audio or transcripts." },
  { id: "b", question: "What does a private coach share?", answer: "Totals only: students, lessons, average readiness." },
];

export const KIT_LONG = {
  name45: "Amelia Grace Fitzgerald-Montgomery Hartley-W",
  studio60: "The Royal Northern Academy of Latin and Ballroom Dancesport",
  email: "amelia.fitzgerald-montgomery.hartley@demo.useinbetween.com",
  big: 1234567,
};

// ---------------------------------------------------------------- heatmap stress test

const WEEK: PracticeHeatmap["days"] = [1, 2, 3, 4, 5, 6, 7];
const fillLevels = (rows: number, v: HeatLevel): HeatLevel[][] => Array.from({ length: rows }, () => Array(7).fill(v));

export const KIT_HEAT_CASES: { id: string; title: string; heatmap: PracticeHeatmap }[] = [
  {
    id: "ref",
    title: "Reference data",
    heatmap: {
      slot_hours: [9, 12, 15, 18, 21],
      days: WEEK,
      levels: [
        [0, 0, 1, 0, 0, 2, 1],
        [1, 0, 1, 1, 1, 2, 2],
        [1, 1, 1, 1, 0, 1, 1],
        [2, 3, 3, 3, 2, 1, 0],
        [1, 2, 2, 2, 1, 0, 0],
      ],
      busiest: { from_day: 2, to_day: 4, from_hour: 18, to_hour: 21 },
    },
  },
  { id: "low", title: "All low, no peak", heatmap: { slot_hours: [9, 12, 15, 18, 21], days: WEEK, levels: fillLevels(5, 0), busiest: null } },
  {
    id: "peak",
    title: "All peak, one day busiest",
    heatmap: { slot_hours: [9, 12, 15, 18, 21], days: WEEK, levels: fillLevels(5, 3), busiest: { from_day: 6, to_day: 6, from_hour: 9, to_hour: 12 } },
  },
  {
    id: "wrap",
    title: "Weekend window Sat–Mon, 7 slots",
    heatmap: {
      slot_hours: [7, 9, 12, 15, 18, 21, 23],
      days: WEEK,
      levels: [
        [1, 0, 0, 0, 0, 2, 2],
        [2, 0, 1, 0, 0, 3, 3],
        [3, 1, 1, 1, 0, 3, 3],
        [2, 1, 1, 1, 1, 2, 2],
        [1, 1, 2, 2, 1, 1, 1],
        [0, 1, 1, 1, 0, 0, 0],
        [0, 0, 0, 0, 0, 0, 0],
      ],
      busiest: { from_day: 6, to_day: 1, from_hour: 9, to_hour: 15 },
    },
  },
];

/** Card width of the heatmap in a 1280 px window, and from 1440 px up (content is capped at 1440). */
export const KIT_HEAT_WIDTHS = [292, 438];
