/** Any ISO 4217 currency code (e.g. "PLN", "NOK", "EUR"), not a fixed union. */
export type Currency = string;

export type Language = "pl" | "en" | "no";

/** Id of one of the people sharing this household's data behind the shared-password login. */
export type ProfileId = string;

export interface Profile {
  id: ProfileId;
  name: string;
}

/** Seeded on first run; ids kept stable so existing `hiddenFromProfile` references keep working. */
export const DEFAULT_PROFILES: Profile[] = [
  { id: "p1", name: "Osoba 1" },
  { id: "p2", name: "Osoba 2" },
];

export interface AppSettings {
  language: Language;
  /** The two currencies the user actively tracks; drives budget fields and dashboard conversion. */
  currencies: [string, string];
  /** The people who can log in and pick this profile; added/renamed/removed in Ustawienia. */
  profiles: Profile[];
}

export type GiftStatus =
  | "idea"
  | "decided"
  | "ordered"
  | "delivered"
  | "wrapped"
  | "given";

export const GIFT_STATUS_ORDER: GiftStatus[] = [
  "idea",
  "decided",
  "ordered",
  "delivered",
  "wrapped",
  "given",
];

export type Priority = "low" | "medium" | "high";

export const PRIORITY_ORDER: Priority[] = ["low", "medium", "high"];

export type TaskStatus = "todo" | "in_progress" | "done";

export interface Money {
  amount: number;
  currency: Currency;
}

export interface Person {
  id: string;
  name: string;
  relation?: string;
  interests: string[];
  notes?: string;
  avatarColor?: string;
  createdAt: string;
  archived?: boolean;
  /** ISO date (YYYY-MM-DD); only month+day are used, year is ignored for the recurring countdown. */
  birthday?: string;
  birthdayReminderDays?: number;
  /** When set, this person — and every gift idea tied to them — is never sent to that profile's browser. */
  hiddenFromProfile?: ProfileId;
  /** Each profile's own note about this person; a profile only ever receives its own entry here. */
  privateNotes?: Partial<Record<ProfileId, string>>;
}

export interface GiftIdea {
  id: string;
  personId: string;
  seasonId: string;
  title: string;
  description?: string;
  category?: string;
  price?: number;
  currency: Currency;
  status: GiftStatus;
  priority: Priority;
  link?: string;
  storeHint?: string;
  orderDeadline?: string;
  orderedAt?: string;
  deliveredAt?: string;
  givenAt?: string;
  createdAt: string;
  /** When set, this gift is never sent to that profile's browser — keeps a surprise from its recipient. */
  hiddenFromProfile?: ProfileId;
}

/** Keyed by ISO currency code — any currency the user has ever budgeted in. */
export type SeasonBudget = Partial<Record<string, number>>;

export interface Season {
  id: string;
  year: number;
  /** Stored for backward compatibility; display should use t("season.label", {year}) instead. */
  label: string;
  budget: SeasonBudget;
  createdAt: string;
  isActive: boolean;
}

export interface Task {
  id: string;
  seasonId: string;
  title: string;
  /** Stable id into defaultTasks.ts's blueprint, for translating built-in task titles/notes. Absent for user-created tasks. */
  builtInKey?: string;
  owner?: string;
  notes?: string;
  dueDate?: string;
  priority: Priority;
  status: TaskStatus;
  relatedPersonId?: string;
  createdAt: string;
}

export interface Occasion {
  id: string;
  title: string;
  /** Stable id into occasions.ts's blueprint, for translating built-in occasion titles. Absent for user-created occasions. */
  key?: string;
  /** "MM-DD", recurring every year. Omitted when isEaster is true. */
  monthDay?: string;
  isEaster?: boolean;
  reminderDaysBefore: number;
  enabled: boolean;
  builtIn?: boolean;
  createdAt: string;
}

export interface AppData {
  version: number;
  seasons: Season[];
  people: Person[];
  gifts: GiftIdea[];
  tasks: Task[];
  occasions: Occasion[];
  activeSeasonId: string;
  settings: AppSettings;
}

export const DATA_VERSION = 1;
