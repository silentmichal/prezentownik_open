import type { Task } from "@/types";
import { christmasEve, addDays, toIsoDate } from "./dates";
import { generateId } from "./id";
import type { TranslationKey } from "./i18n/translations/pl";

interface Blueprint {
  key: string;
  daysBeforeEve: number;
  priority: Task["priority"];
  hasNotes?: boolean;
}

export const BLUEPRINT: Blueprint[] = [
  { key: "budget", daysBeforeEve: 35, priority: "high", hasNotes: true },
  { key: "peopleList", daysBeforeEve: 30, priority: "high" },
  { key: "giftIdeas", daysBeforeEve: 24, priority: "high" },
  { key: "orderShipped", daysBeforeEve: 12, priority: "high", hasNotes: true },
  { key: "buyLocal", daysBeforeEve: 7, priority: "medium" },
  { key: "checkDeliveries", daysBeforeEve: 4, priority: "high" },
  { key: "wrapGifts", daysBeforeEve: 2, priority: "medium" },
  { key: "groceryList", daysBeforeEve: 3, priority: "medium" },
  { key: "budgetRecap", daysBeforeEve: -1, priority: "low", hasNotes: true },
];

/** Fallback literal titles, used only for migrating pre-i18n data that has no `builtInKey`. */
const LEGACY_PL_TITLES: Record<string, string> = {
  budget: "Ustal całkowity budżet na prezenty (PLN i NOK)",
  peopleList: "Zrób listę osób i zapisz ich zainteresowania",
  giftIdeas: "Wybierz pomysł na prezent dla każdej osoby",
  orderShipped: "Zamów prezenty wysyłane kurierem/pocztą",
  buyLocal: "Kup prezenty wymagające zakupu stacjonarnego",
  checkDeliveries: "Sprawdź status dostaw – czy wszystko doszło",
  wrapGifts: "Zapakuj prezenty",
  groceryList: "Zrób listę zakupów spożywczych na święta",
  budgetRecap: "Podsumuj budżet: plan vs. realne wydatki",
};

export function createDefaultTasks(seasonId: string, year: number): Task[] {
  const eve = christmasEve(year);
  const now = new Date().toISOString();
  return BLUEPRINT.map((item) => ({
    id: generateId(),
    seasonId,
    title: LEGACY_PL_TITLES[item.key],
    builtInKey: item.key,
    dueDate: toIsoDate(addDays(eve, -item.daysBeforeEve)),
    priority: item.priority,
    status: "todo",
    createdAt: now,
  }));
}

/** Backfills `builtInKey` on default tasks saved before keys existed, by matching the literal PL title. */
export function backfillTaskKey(task: Task): Task {
  if (task.builtInKey) return task;
  const match = Object.entries(LEGACY_PL_TITLES).find(([, title]) => title === task.title);
  return match ? { ...task, builtInKey: match[0] } : task;
}

export function taskTitle(task: Task, t: (key: TranslationKey) => string): string {
  return task.builtInKey ? t(`task.${task.builtInKey}.title` as TranslationKey) : task.title;
}

export function taskNotes(task: Task, t: (key: TranslationKey) => string): string | undefined {
  if (!task.builtInKey) return task.notes;
  const blueprint = BLUEPRINT.find((b) => b.key === task.builtInKey);
  if (!blueprint?.hasNotes) return task.notes;
  return t(`task.${task.builtInKey}.notes` as TranslationKey);
}
