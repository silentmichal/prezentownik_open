import type { AppData, AppSettings, Profile, Season } from "@/types";
import { DATA_VERSION, DEFAULT_PROFILES } from "@/types";
import { generateId } from "./id";
import { createDefaultTasks, backfillTaskKey } from "./defaultTasks";
import { createDefaultOccasions, backfillOccasionKey } from "./occasions";
import { suggestedSeasonYear } from "./dates";

const STORAGE_KEY = "prezentownik:data:v1";

const DEFAULT_SETTINGS: AppSettings = {
  language: "pl",
  currencies: ["PLN", "NOK"],
  profiles: DEFAULT_PROFILES.map((p) => ({ ...p })),
};

/** Pre-dynamic-profiles shape, kept only so already-saved data upgrades cleanly. */
interface LegacySettingsShape {
  profileNames?: Record<string, string>;
}

function normalizeSettings(settings?: (Partial<AppSettings> & LegacySettingsShape) | null): AppSettings {
  const rawProfiles = settings?.profiles;
  const legacyNames = settings?.profileNames;
  let profiles: Profile[] = Array.isArray(rawProfiles) ? rawProfiles : [];
  if (profiles.length === 0 && legacyNames) {
    profiles = Object.entries(legacyNames).map(([id, name]) => ({ id, name }));
  }
  if (profiles.length === 0) profiles = DEFAULT_SETTINGS.profiles.map((p) => ({ ...p }));
  return {
    language: settings?.language ?? DEFAULT_SETTINGS.language,
    currencies: settings?.currencies ?? DEFAULT_SETTINGS.currencies,
    profiles,
  };
}

export function createSeason(year: number, extra?: Partial<Season>): Season {
  return {
    id: generateId(),
    year,
    label: `Święta ${year}`,
    budget: {},
    createdAt: new Date().toISOString(),
    isActive: true,
    ...extra,
  };
}

export const EMPTY_DATA: AppData = {
  version: DATA_VERSION,
  seasons: [],
  people: [],
  gifts: [],
  tasks: [],
  occasions: [],
  activeSeasonId: "",
  settings: DEFAULT_SETTINGS,
};

export function createInitialData(): AppData {
  const year = suggestedSeasonYear();
  const season = createSeason(year);
  return {
    version: DATA_VERSION,
    seasons: [season],
    people: [],
    gifts: [],
    tasks: createDefaultTasks(season.id, year),
    occasions: createDefaultOccasions(),
    activeSeasonId: season.id,
    settings: { ...DEFAULT_SETTINGS },
  };
}

export function backfill(data: AppData): AppData {
  return {
    ...data,
    settings: normalizeSettings(data.settings),
    occasions: data.occasions.map(backfillOccasionKey),
    tasks: data.tasks.map(backfillTaskKey),
  };
}

export function loadData(): AppData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AppData;
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.seasons)) {
      return null;
    }
    if (!Array.isArray(parsed.occasions)) {
      parsed.occasions = createDefaultOccasions();
    }
    return backfill(parsed);
  } catch {
    return null;
  }
}

export function saveData(data: AppData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const MIGRATION_OFFERED_KEY = "prezentownik:migration-offered:v1";

export function hasOfferedMigration(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(MIGRATION_OFFERED_KEY) === "1";
}

export function markMigrationOffered(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(MIGRATION_OFFERED_KEY, "1");
}

export function hasMeaningfulLocalData(data: AppData): boolean {
  return data.people.length > 0 || data.gifts.length > 0;
}

export function exportDataToFile(data: AppData): void {
  if (typeof window === "undefined") return;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `prezentownik-backup-${date}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export type ImportErrorCode = "invalidJson" | "invalidStructure" | "notPrezentownik";

export class ImportError extends Error {
  code: ImportErrorCode;
  constructor(code: ImportErrorCode) {
    super(code);
    this.code = code;
  }
}

export function parseImportedJson(text: string): AppData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ImportError("invalidJson");
  }
  if (!parsed || typeof parsed !== "object") {
    throw new ImportError("invalidStructure");
  }
  const data = parsed as Partial<AppData>;
  if (
    !Array.isArray(data.seasons) ||
    !Array.isArray(data.people) ||
    !Array.isArray(data.gifts) ||
    !Array.isArray(data.tasks) ||
    typeof data.activeSeasonId !== "string"
  ) {
    throw new ImportError("notPrezentownik");
  }
  return backfill({
    version: DATA_VERSION,
    seasons: data.seasons,
    people: data.people,
    gifts: data.gifts,
    tasks: data.tasks,
    occasions: Array.isArray(data.occasions) ? data.occasions : createDefaultOccasions(),
    activeSeasonId: data.activeSeasonId,
    settings: data.settings ?? { ...DEFAULT_SETTINGS },
  } as AppData);
}
