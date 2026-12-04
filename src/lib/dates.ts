import type { Language } from "@/types";
import { localeForLanguage } from "@/lib/i18n/locale";

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function todayIso(): string {
  return startOfDay(new Date()).toISOString().slice(0, 10);
}

export function christmasEve(year: number): Date {
  return new Date(year, 11, 24);
}

export function daysBetween(from: Date, to: Date): number {
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

export function daysUntil(date: Date): number {
  return daysBetween(new Date(), date);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function toIsoDate(date: Date): string {
  return startOfDay(date).toISOString().slice(0, 10);
}

export function formatDate(iso: string | undefined, lang: Language): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(localeForLanguage(lang), {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function isPast(iso?: string): boolean {
  if (!iso) return false;
  return daysBetween(new Date(), new Date(iso)) < 0;
}

export function isSoon(iso?: string, withinDays = 3): boolean {
  if (!iso) return false;
  const diff = daysBetween(new Date(), new Date(iso));
  return diff >= 0 && diff <= withinDays;
}

export function monthDayFromIso(iso: string): string {
  const d = new Date(iso);
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${month}-${day}`;
}

export function formatMonthDay(monthDay: string, lang: Language): string {
  const [month, day] = monthDay.split("-").map(Number);
  if (!month || !day) return "—";
  // Use a non-leap-safe reference year; only month/day are rendered.
  const d = new Date(2024, month - 1, day);
  return d.toLocaleDateString(localeForLanguage(lang), { day: "numeric", month: "long" });
}

/** Anonymous Gregorian algorithm (Meeus/Jones/Butcher) for Easter Sunday. */
export function computeEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Next occurrence (today or in the future) of a recurring "MM-DD" date or Easter Sunday. */
export function nextOccurrence(opts: { monthDay?: string; isEaster?: boolean }): Date {
  const now = startOfDay(new Date());
  const thisYear = now.getFullYear();
  const candidateFor = (year: number) => {
    if (opts.isEaster) return computeEasterSunday(year);
    const [month, day] = (opts.monthDay ?? "01-01").split("-").map(Number);
    return new Date(year, (month || 1) - 1, day || 1);
  };
  let candidate = candidateFor(thisYear);
  if (daysBetween(now, candidate) < 0) candidate = candidateFor(thisYear + 1);
  return candidate;
}

export function suggestedSeasonYear(): number {
  const now = new Date();
  if (now.getMonth() === 11 && now.getDate() > 26) {
    return now.getFullYear() + 1;
  }
  return now.getFullYear();
}
