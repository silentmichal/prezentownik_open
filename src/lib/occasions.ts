import type { AppData, Occasion, Person } from "@/types";
import { generateId } from "./id";
import { daysUntil, nextOccurrence } from "./dates";
import type { TranslationKey } from "./i18n/translations/pl";

interface Blueprint {
  key: string;
  monthDay?: string;
  isEaster?: boolean;
  reminderDaysBefore: number;
  enabledByDefault: boolean;
}

export const BUILT_IN_BLUEPRINT: Blueprint[] = [
  { key: "mikolajki", monthDay: "12-06", reminderDaysBefore: 5, enabledByDefault: true },
  { key: "sylwester", monthDay: "12-31", reminderDaysBefore: 5, enabledByDefault: true },
  { key: "dzien-babci", monthDay: "01-21", reminderDaysBefore: 5, enabledByDefault: false },
  { key: "dzien-dziadka", monthDay: "01-22", reminderDaysBefore: 5, enabledByDefault: false },
  { key: "walentynki", monthDay: "02-14", reminderDaysBefore: 7, enabledByDefault: false },
  { key: "dzien-kobiet", monthDay: "03-08", reminderDaysBefore: 5, enabledByDefault: false },
  { key: "wielkanoc", isEaster: true, reminderDaysBefore: 10, enabledByDefault: false },
  { key: "dzien-matki", monthDay: "05-26", reminderDaysBefore: 7, enabledByDefault: false },
  { key: "dzien-dziecka", monthDay: "06-01", reminderDaysBefore: 5, enabledByDefault: false },
  { key: "dzien-ojca", monthDay: "06-23", reminderDaysBefore: 7, enabledByDefault: false },
  { key: "andrzejki", monthDay: "11-30", reminderDaysBefore: 5, enabledByDefault: false },
];

/** Fallback literal titles, used only for migrating pre-i18n data that has no `key`. */
const LEGACY_PL_TITLES: Record<string, string> = {
  mikolajki: "Mikołajki",
  sylwester: "Sylwester / Nowy Rok",
  "dzien-babci": "Dzień Babci",
  "dzien-dziadka": "Dzień Dziadka",
  walentynki: "Walentynki",
  "dzien-kobiet": "Dzień Kobiet",
  wielkanoc: "Wielkanoc",
  "dzien-matki": "Dzień Matki",
  "dzien-dziecka": "Dzień Dziecka",
  "dzien-ojca": "Dzień Ojca",
  andrzejki: "Andrzejki",
};

export function createDefaultOccasions(): Occasion[] {
  const now = new Date().toISOString();
  return BUILT_IN_BLUEPRINT.map((b) => ({
    id: generateId(),
    title: LEGACY_PL_TITLES[b.key],
    key: b.key,
    monthDay: b.monthDay,
    isEaster: b.isEaster,
    reminderDaysBefore: b.reminderDaysBefore,
    enabled: b.enabledByDefault,
    builtIn: true,
    createdAt: now,
  }));
}

/** Backfills `key` on built-in occasions saved before keys existed, by matching monthDay/isEaster. */
export function backfillOccasionKey(occasion: Occasion): Occasion {
  if (!occasion.builtIn || occasion.key) return occasion;
  const match = BUILT_IN_BLUEPRINT.find((b) =>
    b.isEaster ? occasion.isEaster : b.monthDay === occasion.monthDay,
  );
  return match ? { ...occasion, key: match.key } : occasion;
}

export function occasionTitle(occasion: Occasion, t: (key: TranslationKey) => string): string {
  return occasion.key ? t(`occasion.${occasion.key}` as TranslationKey) : occasion.title;
}

export interface UpcomingEntry {
  id: string;
  title: string;
  date: Date;
  daysUntil: number;
  remind: boolean;
  source: "birthday" | "occasion";
  personName?: string;
}

export function getUpcomingEntries(
  data: Pick<AppData, "people" | "occasions">,
  t: (key: TranslationKey, params?: Record<string, string | number>) => string,
  limit = 6,
): UpcomingEntry[] {
  const entries: UpcomingEntry[] = [];

  for (const person of data.people as Person[]) {
    if (person.archived || !person.birthday) continue;
    const monthDay = person.birthday.slice(5);
    const date = nextOccurrence({ monthDay });
    const days = daysUntil(date);
    const reminderDays = person.birthdayReminderDays ?? 7;
    entries.push({
      id: `birthday-${person.id}`,
      title: t("occasion.birthdayPrefix", { name: person.name }),
      date,
      daysUntil: days,
      remind: days <= reminderDays,
      source: "birthday",
      personName: person.name,
    });
  }

  for (const occasion of data.occasions) {
    if (!occasion.enabled) continue;
    const date = nextOccurrence({ monthDay: occasion.monthDay, isEaster: occasion.isEaster });
    const days = daysUntil(date);
    entries.push({
      id: `occasion-${occasion.id}`,
      title: occasionTitle(occasion, t),
      date,
      daysUntil: days,
      remind: days <= occasion.reminderDaysBefore,
      source: "occasion",
    });
  }

  return entries.sort((a, b) => a.daysUntil - b.daysUntil).slice(0, limit);
}
