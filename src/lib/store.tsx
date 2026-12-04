"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type {
  AppData,
  AppSettings,
  GiftIdea,
  Occasion,
  Person,
  Profile,
  ProfileId,
  Season,
  SeasonBudget,
  Task,
} from "@/types";
import { DEFAULT_PROFILES } from "@/types";
import { generateId } from "./id";
import { createDefaultTasks } from "./defaultTasks";
import {
  EMPTY_DATA,
  createInitialData,
  createSeason,
  loadData,
  markMigrationOffered,
  saveData,
} from "./storage";
import { useToast } from "./toast";

export type AuthStatus = "loading" | "unconfigured" | "anonymous" | "pending-profile" | "authenticated";

interface StoreApi {
  data: AppData;
  hydrated: boolean;
  activeSeason: Season;

  authStatus: AuthStatus;
  profile: ProfileId | null;
  profiles: Profile[];
  authError: string | null;
  login: (password: string) => Promise<boolean>;
  selectProfile: (profile: ProfileId) => Promise<boolean>;
  switchProfile: () => void;
  logout: () => Promise<void>;

  migrationOffer: AppData | null;
  applyMigration: () => void;
  dismissMigration: () => void;

  addPerson: (input: Omit<Person, "id" | "createdAt">) => Person;
  updatePerson: (id: string, patch: Partial<Omit<Person, "id">>) => void;
  deletePerson: (id: string) => void;

  addGift: (input: Omit<GiftIdea, "id" | "createdAt">) => GiftIdea;
  updateGift: (id: string, patch: Partial<Omit<GiftIdea, "id">>) => void;
  deleteGift: (id: string) => void;

  addTask: (input: Omit<Task, "id" | "createdAt">) => Task;
  updateTask: (id: string, patch: Partial<Omit<Task, "id">>) => void;
  deleteTask: (id: string) => void;

  addOccasion: (input: Omit<Occasion, "id" | "createdAt">) => Occasion;
  updateOccasion: (id: string, patch: Partial<Omit<Occasion, "id">>) => void;
  deleteOccasion: (id: string) => void;

  updateSeasonBudget: (seasonId: string, budget: SeasonBudget) => void;
  startNextSeason: () => Season;
  setActiveSeasonId: (seasonId: string) => void;
  updateSettings: (patch: Partial<AppSettings>) => void;

  replaceAllData: (next: AppData) => void;
  resetAllData: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

const PROFILE_KEY = "prezentownik:active-profile:v1";

export function StoreProvider({ children }: { children: ReactNode }) {
  const { showToast } = useToast();
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [hydrated, setHydrated] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus>("loading");
  const [profile, setProfile] = useState<ProfileId | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>(DEFAULT_PROFILES);
  const [authError] = useState<string | null>(null);
  const [migrationOffer, setMigrationOffer] = useState<AppData | null>(null);
  const skipNextSaveRef = useRef(false);

  useEffect(() => {
    const initialData = loadData() ?? createInitialData();
    setData(initialData);
    setProfiles(initialData.settings.profiles);
    const storedProfile = window.localStorage.getItem(PROFILE_KEY);
    const activeProfile =
      initialData.settings.profiles.find((item) => item.id === storedProfile)?.id ??
      initialData.settings.profiles[0]?.id ??
      DEFAULT_PROFILES[0].id;
    setProfile(activeProfile);
    setAuthStatus("authenticated");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    setProfiles(data.settings.profiles);
    try {
      saveData(data);
    } catch {
      showToast("Nie udało się zapisać danych lokalnie. Zwolnij miejsce na dysku i spróbuj ponownie.", "error");
    }
  }, [data, hydrated, showToast]);

  const login = useCallback(async (_password: string) => true, []);

  const selectProfile = useCallback(
    async (selected: ProfileId) => {
      if (!data.settings.profiles.some((item) => item.id === selected)) return false;
      setProfile(selected);
      window.localStorage.setItem(PROFILE_KEY, selected);
      return true;
    },
    [data.settings.profiles],
  );

  const switchProfile = useCallback(() => {
    const available = data.settings.profiles;
    if (available.length === 0) return;
    const currentIndex = available.findIndex((item) => item.id === profile);
    const next = available[(currentIndex + 1) % available.length];
    setProfile(next.id);
    window.localStorage.setItem(PROFILE_KEY, next.id);
  }, [data.settings.profiles, profile]);

  const logout = useCallback(async () => {}, []);

  const applyMigration = useCallback(() => {
    if (!migrationOffer) return;
    markMigrationOffered();
    skipNextSaveRef.current = false;
    setData(migrationOffer);
    setMigrationOffer(null);
  }, [migrationOffer]);

  const dismissMigration = useCallback(() => {
    markMigrationOffered();
    setMigrationOffer(null);
  }, []);

  const addPerson = useCallback((input: Omit<Person, "id" | "createdAt">) => {
    const person: Person = { ...input, id: generateId(), createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, people: [...prev.people, person] }));
    return person;
  }, []);

  const updatePerson = useCallback((id: string, patch: Partial<Omit<Person, "id">>) => {
    setData((prev) => ({
      ...prev,
      people: prev.people.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }, []);

  const deletePerson = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      people: prev.people.filter((p) => p.id !== id),
      gifts: prev.gifts.filter((g) => g.personId !== id),
    }));
  }, []);

  const addGift = useCallback((input: Omit<GiftIdea, "id" | "createdAt">) => {
    const gift: GiftIdea = { ...input, id: generateId(), createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, gifts: [...prev.gifts, gift] }));
    return gift;
  }, []);

  const updateGift = useCallback((id: string, patch: Partial<Omit<GiftIdea, "id">>) => {
    setData((prev) => ({
      ...prev,
      gifts: prev.gifts.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  }, []);

  const deleteGift = useCallback((id: string) => {
    setData((prev) => ({ ...prev, gifts: prev.gifts.filter((g) => g.id !== id) }));
  }, []);

  const addTask = useCallback((input: Omit<Task, "id" | "createdAt">) => {
    const task: Task = { ...input, id: generateId(), createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, tasks: [...prev.tasks, task] }));
    return task;
  }, []);

  const updateTask = useCallback((id: string, patch: Partial<Omit<Task, "id">>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setData((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }, []);

  const addOccasion = useCallback((input: Omit<Occasion, "id" | "createdAt">) => {
    const occasion: Occasion = { ...input, id: generateId(), createdAt: new Date().toISOString() };
    setData((prev) => ({ ...prev, occasions: [...prev.occasions, occasion] }));
    return occasion;
  }, []);

  const updateOccasion = useCallback((id: string, patch: Partial<Omit<Occasion, "id">>) => {
    setData((prev) => ({
      ...prev,
      occasions: prev.occasions.map((o) => (o.id === id ? { ...o, ...patch } : o)),
    }));
  }, []);

  const deleteOccasion = useCallback((id: string) => {
    setData((prev) => ({ ...prev, occasions: prev.occasions.filter((o) => o.id !== id) }));
  }, []);

  const updateSeasonBudget = useCallback((seasonId: string, budget: SeasonBudget) => {
    setData((prev) => ({
      ...prev,
      seasons: prev.seasons.map((s) => (s.id === seasonId ? { ...s, budget } : s)),
    }));
  }, []);

  const startNextSeason = useCallback(() => {
    let created: Season = createSeason(new Date().getFullYear());
    setData((prev) => {
      const current = prev.seasons.find((s) => s.id === prev.activeSeasonId);
      const nextYear = (current?.year ?? new Date().getFullYear()) + 1;
      created = createSeason(nextYear);
      const newTasks = createDefaultTasks(created.id, nextYear);
      return {
        ...prev,
        seasons: [
          ...prev.seasons.map((s) => (s.id === prev.activeSeasonId ? { ...s, isActive: false } : s)),
          created,
        ],
        tasks: [...prev.tasks, ...newTasks],
        activeSeasonId: created.id,
      };
    });
    return created;
  }, []);

  const setActiveSeasonId = useCallback((seasonId: string) => {
    setData((prev) => ({ ...prev, activeSeasonId: seasonId }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const replaceAllData = useCallback((next: AppData) => {
    setData(next);
  }, []);

  const resetAllData = useCallback(() => {
    setData(createInitialData());
  }, []);

  const activeSeason = useMemo(() => {
    return (
      data.seasons.find((s) => s.id === data.activeSeasonId) ??
      data.seasons[data.seasons.length - 1]
    );
  }, [data.seasons, data.activeSeasonId]);

  const value = useMemo<StoreApi>(
    () => ({
      data,
      hydrated,
      activeSeason,
      authStatus,
      profile,
      profiles,
      authError,
      login,
      selectProfile,
      switchProfile,
      logout,
      migrationOffer,
      applyMigration,
      dismissMigration,
      addPerson,
      updatePerson,
      deletePerson,
      addGift,
      updateGift,
      deleteGift,
      addTask,
      updateTask,
      deleteTask,
      addOccasion,
      updateOccasion,
      deleteOccasion,
      updateSeasonBudget,
      startNextSeason,
      setActiveSeasonId,
      updateSettings,
      replaceAllData,
      resetAllData,
    }),
    [
      data,
      hydrated,
      activeSeason,
      authStatus,
      profile,
      profiles,
      authError,
      login,
      selectProfile,
      switchProfile,
      logout,
      migrationOffer,
      applyMigration,
      dismissMigration,
      addPerson,
      updatePerson,
      deletePerson,
      addGift,
      updateGift,
      deleteGift,
      addTask,
      updateTask,
      deleteTask,
      addOccasion,
      updateOccasion,
      deleteOccasion,
      updateSeasonBudget,
      startNextSeason,
      setActiveSeasonId,
      updateSettings,
      replaceAllData,
      resetAllData,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
