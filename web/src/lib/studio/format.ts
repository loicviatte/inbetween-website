// Display formatting for the studio dashboard. Pure functions, safe on server and client.

import { PRICES } from "./constants";
import type { IsoDate } from "./types";

const LOCALE = "en-GB";

export function formatNumber(n: number): string {
  return new Intl.NumberFormat(LOCALE).format(n);
}

export function formatMoney(n: number, opts: { decimals?: boolean } = {}): string {
  const decimals = opts.decimals ?? !Number.isInteger(n);
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: PRICES.currency,
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: decimals ? 2 : 0,
  }).format(n);
}

/** "+12", "−3", "0". Uses a real minus sign. */
export function formatDelta(n: number): string {
  if (n > 0) return `+${formatNumber(n)}`;
  if (n < 0) return `−${formatNumber(Math.abs(n))}`;
  return "0";
}

export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
}

export function firstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

const DAY_MS = 86_400_000;

/** "Today", "Yesterday", "3 days ago", "2 weeks ago", relative to the demo's as_of date. */
export function relativeDay(date: IsoDate | null, asOf: IsoDate): string {
  if (!date) return "—";
  const days = Math.round((Date.parse(asOf.slice(0, 10)) - Date.parse(date.slice(0, 10))) / DAY_MS);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 14) return `${days} days ago`;
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
}

export function monthShort(date: IsoDate): string {
  // en-US gives "Sep" (en-GB gives "Sept"), as in the references.
  return new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format(new Date(date));
}

export function monthLong(date: IsoDate): string {
  return new Intl.DateTimeFormat(LOCALE, { month: "long", timeZone: "UTC" }).format(new Date(date));
}

/** "14 Nov" */
export function dayMonth(date: IsoDate): string {
  // "18 Sep", not the en-GB "18 Sept", as in the references.
  return `${new Date(date).getUTCDate()} ${monthShort(date)}`;
}

const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** ISO weekday 1–7 → "Mon"…"Sun". */
export function weekdayShort(isoDay: number): string {
  return WEEKDAY_SHORT[(isoDay - 1 + 7) % 7];
}

/** 9 → "9 AM", 12 → "12 PM", 18 → "6 PM". */
export function hourLabel(h: number): string {
  const suffix = h < 12 || h === 24 ? "AM" : "PM";
  const v = h % 12 === 0 ? 12 : h % 12;
  return `${v} ${suffix}`;
}

/** 18 → "18:00". */
export function hour24(h: number): string {
  return `${String(h).padStart(2, "0")}:00`;
}

/** The month before an ISO month, as a long name: "2026-10-01" → "September". */
export function previousMonthLong(month: IsoDate): string {
  const d = new Date(month);
  d.setUTCMonth(d.getUTCMonth() - 1);
  return monthLong(d.toISOString());
}

/** "May–Oct 2026" for a list of ISO months. */
export function monthRange(first: IsoDate, last: IsoDate): string {
  const year = new Date(last).getUTCFullYear();
  return `${monthShort(first)}–${monthShort(last)} ${year}`;
}

const HOUR_MS = 3_600_000;

/** "2 h ago", "Yesterday", "3 days ago"… for a date-time, relative to the demo's as_of. */
export function relativeTime(date: IsoDate | null, asOf: IsoDate): string {
  if (!date) return "—";
  const hours = (Date.parse(asOf) - Date.parse(date)) / HOUR_MS;
  if (hours < 1) return "Just now";
  if (hours < 24 && date.slice(0, 10) === asOf.slice(0, 10)) return `${Math.floor(hours)} h ago`;
  return relativeDay(date, asOf);
}

/** "March 2023" */
export function monthYear(date: IsoDate): string {
  return new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date));
}

/** "16 October" */
export function dayMonthLong(date: IsoDate): string {
  return new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(date));
}

/** Whole days from as_of to a future date: "in 20 days". */
export function daysUntil(date: IsoDate, asOf: IsoDate): number {
  return Math.round((Date.parse(date.slice(0, 10)) - Date.parse(asOf.slice(0, 10))) / DAY_MS);
}

/** Possessive and object forms for sentences about a person. */
export function pronounForms(p: "she" | "he" | "they") {
  if (p === "she") return { subject: "she", object: "her", possessive: "her", Subject: "She", Possessive: "Her" };
  if (p === "he") return { subject: "he", object: "him", possessive: "his", Subject: "He", Possessive: "His" };
  return { subject: "they", object: "them", possessive: "their", Subject: "They", Possessive: "Their" };
}

/** "Latin", "Latin & 10-dance", "Ballroom, juniors" */
export function coachStyleLine(styles: string[], focusGroup: string | null): string {
  const base = styles.join(" & ");
  return focusGroup ? `${base}, ${focusGroup}` : base;
}

/** "Bellini Dance Studio" → "Bellini"; "The Royal Northern Academy" → "Royal". */
export function studioShortName(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const first = words[0]?.toLowerCase() === "the" && words.length > 1 ? words[1] : words[0];
  return first ?? name;
}

/** 1 → "1st", 2 → "2nd", 11 → "11th", 22 → "22nd". */
export function ordinal(n: number): string {
  const t = n % 100;
  if (t >= 11 && t <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] ?? "th"}`;
}

/** "Sat 18 Oct" (UTC date). */
export function weekdayDayMonth(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).replace(",", "");
}
