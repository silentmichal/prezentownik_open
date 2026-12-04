"use client";

import { useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { Badge, Button, Card, ConfirmDialog, IconButton, Input, Label, PageLoader, Select } from "@/components/ui";
import { useInstallPrompt } from "@/lib/install";
import { exportDataToFile, parseImportedJson, ImportError, type ImportErrorCode } from "@/lib/storage";
import { daysUntil, formatDate, formatMonthDay, nextOccurrence } from "@/lib/dates";
import { occasionTitle } from "@/lib/occasions";
import { SUPPORTED_CURRENCIES, currencyDisplayName } from "@/lib/currencies";
import { generateId } from "@/lib/id";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { useToast } from "@/lib/toast";
import type { Language, Occasion, Profile } from "@/types";
import { TrashIcon } from "@/components/icons";

const LANGUAGE_OPTIONS: { value: Language; label: string }[] = [
  { value: "pl", label: "Polski" },
  { value: "en", label: "English" },
  { value: "no", label: "Norsk" },
];

export default function SettingsPage() {
  const {
    data,
    activeSeason,
    updateSeasonBudget,
    startNextSeason,
    setActiveSeasonId,
    replaceAllData,
    resetAllData,
    addOccasion,
    updateOccasion,
    deleteOccasion,
    updateSettings,
    hydrated,
    profile,
    switchProfile,
  } = useStore();
  const { t, lang, locale } = useTranslation();
  const { canInstall, installed, install } = useInstallPrompt();
  const { showToast } = useToast();
  const [currencyA, currencyB] = data.settings.currencies;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [budgetA, setBudgetA] = useState(String(activeSeason?.budget[currencyA] ?? ""));
  const [budgetB, setBudgetB] = useState(String(activeSeason?.budget[currencyB] ?? ""));
  const [newOccasionTitle, setNewOccasionTitle] = useState("");
  const [newOccasionDate, setNewOccasionDate] = useState("");
  const [newProfileName, setNewProfileName] = useState("");
  const [startSeasonConfirm, setStartSeasonConfirm] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const [deleteOccasionTarget, setDeleteOccasionTarget] = useState<Occasion | null>(null);
  const [deleteProfileTarget, setDeleteProfileTarget] = useState<Profile | null>(null);

  if (!hydrated || !activeSeason) return <PageLoader />;

  function saveBudget() {
    updateSeasonBudget(activeSeason.id, {
      ...activeSeason.budget,
      [currencyA]: budgetA.trim() ? Number(budgetA) : undefined,
      [currencyB]: budgetB.trim() ? Number(budgetB) : undefined,
    });
    showToast(t("toast.budgetSaved"));
  }

  function handleStartNextSeason() {
    startNextSeason();
    setBudgetA("");
    setBudgetB("");
    showToast(t("toast.seasonStarted", { year: activeSeason.year + 1 }));
  }

  function handleExport() {
    exportDataToFile(data);
    showToast(t("toast.dataExported"));
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = parseImportedJson(String(reader.result));
        replaceAllData(imported);
        showToast(t("settings.importSuccess"));
      } catch (err) {
        const code: ImportErrorCode = err instanceof ImportError ? err.code : "invalidStructure";
        const key: TranslationKey =
          code === "invalidJson" ? "settings.jsonInvalid" : code === "notPrezentownik" ? "settings.jsonNotPrezentownik" : "settings.jsonInvalidStructure";
        showToast(t(key), "error");
      }
    };
    reader.readAsText(file);
  }

  function handleAddOccasion() {
    if (!newOccasionTitle.trim() || !newOccasionDate) return;
    addOccasion({
      title: newOccasionTitle.trim(),
      monthDay: newOccasionDate.slice(5),
      reminderDaysBefore: 7,
      enabled: true,
      builtIn: false,
    });
    setNewOccasionTitle("");
    setNewOccasionDate("");
    showToast(t("toast.occasionAdded"));
  }

  function handleReset() {
    resetAllData();
    showToast(t("toast.dataReset"));
  }

  function renameProfile(id: string, name: string) {
    updateSettings({ profiles: data.settings.profiles.map((p) => (p.id === id ? { ...p, name } : p)) });
  }

  function handleAddProfile() {
    if (!newProfileName.trim()) return;
    updateSettings({ profiles: [...data.settings.profiles, { id: generateId(), name: newProfileName.trim() }] });
    setNewProfileName("");
    showToast(t("toast.profileAdded"));
  }

  function handleDeleteProfile(target: Profile) {
    if (data.settings.profiles.length <= 1) return;
    updateSettings({ profiles: data.settings.profiles.filter((p) => p.id !== target.id) });
    showToast(t("toast.deleted"));
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-semibold text-sand-900">{t("nav.settings")}</h1>
        <p className="text-sm text-sand-500">{t("settings.subtitle")}</p>
      </div>

      <Card className="p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-sand-800">{t("settings.langCurrencyTitle")}</h2>
        <p className="mb-3 text-xs text-sand-500">{t("settings.langCurrencyDescription")}</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <Label htmlFor="settings-language">{t("settings.language")}</Label>
            <Select
              id="settings-language"
              value={lang}
              onChange={(e) => updateSettings({ language: e.target.value as Language })}
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="settings-currency-1">{t("settings.currency1")}</Label>
            <Select
              id="settings-currency-1"
              value={currencyA}
              onChange={(e) => updateSettings({ currencies: [e.target.value, currencyB] })}
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c} — {currencyDisplayName(c, locale)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="settings-currency-2">{t("settings.currency2")}</Label>
            <Select
              id="settings-currency-2"
              value={currencyB}
              onChange={(e) => updateSettings({ currencies: [currencyA, e.target.value] })}
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c} — {currencyDisplayName(c, locale)}
                </option>
              ))}
            </Select>
          </div>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-3 font-display text-base font-semibold text-sand-800">
          {t("settings.budgetTitle", { season: t("season.label", { year: activeSeason.year }) })}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="budget-a">{currencyA}</Label>
            <Input id="budget-a" type="number" min="0" value={budgetA} onChange={(e) => setBudgetA(e.target.value)} placeholder={t("settings.amountPlaceholder")} />
          </div>
          <div>
            <Label htmlFor="budget-b">{currencyB}</Label>
            <Input id="budget-b" type="number" min="0" value={budgetB} onChange={(e) => setBudgetB(e.target.value)} placeholder={t("settings.amountPlaceholder")} />
          </div>
        </div>
        <Button className="mt-3" size="sm" onClick={saveBudget}>
          {t("settings.saveBudget")}
        </Button>
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 font-display text-base font-semibold text-sand-800">{t("settings.seasonsTitle")}</h2>
        <p className="mb-3 text-xs text-sand-500">{t("settings.seasonsDescription")}</p>
        <ul className="mb-3 flex flex-col gap-1.5">
          {[...data.seasons].sort((a, b) => b.year - a.year).map((season) => (
            <li key={season.id} className="flex items-center justify-between rounded-lg border border-sand-100 px-3 py-2 text-sm">
              <span className="flex items-center gap-2">
                {t("season.label", { year: season.year })}
                {season.id === activeSeason.id ? <Badge tone="pine">{t("settings.active")}</Badge> : null}
              </span>
              {season.id !== activeSeason.id ? (
                <button onClick={() => setActiveSeasonId(season.id)} className="text-xs font-semibold text-pine-700 transition-colors hover:underline">
                  {t("settings.switchSeason")}
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <Button variant="secondary" size="sm" onClick={() => setStartSeasonConfirm(true)}>
          {t("settings.startNextSeason", { year: activeSeason.year + 1 })}
        </Button>
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 font-display text-base font-semibold text-sand-800">{t("settings.occasionsTitle")}</h2>
        <p className="mb-3 text-xs text-sand-500">{t("settings.occasionsDescription")}</p>
        <ul className="mb-4 flex flex-col gap-1.5">
          {[...data.occasions]
            .sort((a, b) => daysUntil(nextOccurrence({ monthDay: a.monthDay, isEaster: a.isEaster })) - daysUntil(nextOccurrence({ monthDay: b.monthDay, isEaster: b.isEaster })))
            .map((occasion) => (
              <li
                key={occasion.id}
                className="flex flex-col gap-2 rounded-lg border border-sand-100 px-3 py-2 text-sm transition-colors hover:border-sand-200 hover:bg-sand-50/60 sm:flex-row sm:items-center sm:justify-between"
              >
                <label className="flex min-w-0 items-center gap-2 sm:flex-1">
                  <input
                    type="checkbox"
                    checked={occasion.enabled}
                    onChange={(e) => updateOccasion(occasion.id, { enabled: e.target.checked })}
                    className="h-4 w-4 shrink-0 accent-pine-700"
                  />
                  <span className="truncate text-sand-700">{occasionTitle(occasion, t)}</span>
                  <span className="shrink-0 text-xs text-sand-400">
                    {occasion.isEaster ? t("settings.movableFeast") : formatMonthDay(occasion.monthDay ?? "", lang)}
                  </span>
                </label>
                <div className="flex shrink-0 items-center gap-2 pl-6 sm:pl-0">
                  <span className="text-xs text-sand-400">{t("settings.remindBefore")}</span>
                  <Input
                    type="number"
                    min="0"
                    max="60"
                    value={occasion.reminderDaysBefore}
                    onChange={(e) => updateOccasion(occasion.id, { reminderDaysBefore: Number(e.target.value) || 0 })}
                    className="w-16 py-1 text-xs"
                  />
                  <span className="text-xs text-sand-400">{t("settings.daysBefore")}</span>
                  {!occasion.builtIn ? (
                    <IconButton onClick={() => setDeleteOccasionTarget(occasion)} aria-label={t("common.delete")}>
                      <TrashIcon className="h-4 w-4" />
                    </IconButton>
                  ) : null}
                </div>
              </li>
            ))}
        </ul>
        <div className="flex flex-wrap items-end gap-2">
          <div className="basis-full sm:basis-0 sm:flex-1">
            <Label htmlFor="occasion-title">{t("settings.customOccasionLabel")}</Label>
            <Input id="occasion-title" value={newOccasionTitle} onChange={(e) => setNewOccasionTitle(e.target.value)} placeholder={t("settings.customOccasionPlaceholder")} />
          </div>
          <div className="flex-1 sm:flex-none">
            <Label htmlFor="occasion-date">{t("settings.dateLabel")}</Label>
            <Input id="occasion-date" type="date" value={newOccasionDate} onChange={(e) => setNewOccasionDate(e.target.value)} />
          </div>
          <Button variant="secondary" size="sm" onClick={handleAddOccasion}>
            {t("common.add")}
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 font-display text-base font-semibold text-sand-800">{t("settings.accountTitle")}</h2>
        <p className="mb-3 text-xs text-sand-500">{t("settings.accountDescription")}</p>
        <ul className="mb-3 flex flex-col gap-2">
          {data.settings.profiles.map((p) => (
            <li key={p.id} className="flex items-center gap-2">
              <Input value={p.name} onChange={(e) => renameProfile(p.id, e.target.value)} className="flex-1" aria-label={t("settings.addProfileLabel")} />
              <IconButton
                onClick={() => setDeleteProfileTarget(p)}
                aria-label={t("common.delete")}
                disabled={data.settings.profiles.length <= 1}
                title={data.settings.profiles.length <= 1 ? t("settings.cannotDeleteLastProfile") : t("common.delete")}
              >
                <TrashIcon className="h-4 w-4" />
              </IconButton>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-end gap-2">
          <div className="basis-full sm:basis-0 sm:flex-1">
            <Label htmlFor="new-profile-name">{t("settings.addProfileLabel")}</Label>
            <Input
              id="new-profile-name"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder={t("settings.addProfilePlaceholder")}
            />
          </div>
          <Button variant="secondary" size="sm" onClick={handleAddProfile}>
            {t("common.add")}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {profile ? (
            <Badge tone="pine">{data.settings.profiles.find((p) => p.id === profile)?.name}</Badge>
          ) : null}
          <Button variant="secondary" size="sm" onClick={switchProfile}>
            {t("settings.switchProfile")}
          </Button>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 font-display text-base font-semibold text-sand-800">{t("install.title")}</h2>
        {installed ? (
          <p className="text-xs text-sand-500">{t("install.installed")}</p>
        ) : (
          <>
            <p className="mb-3 text-xs text-sand-500">{t("install.description")}</p>
            {canInstall ? (
              <Button size="sm" onClick={install}>
                {t("install.button")}
              </Button>
            ) : (
              <p className="text-xs text-sand-500">{t("install.manual")}</p>
            )}
          </>
        )}
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 font-display text-base font-semibold text-sand-800">{t("settings.backupTitle")}</h2>
        <p className="mb-3 text-xs text-sand-500">{t("settings.backupDescription")}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="sm" onClick={handleExport}>
            {t("settings.exportData")}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
            {t("settings.importData")}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = "";
            }}
          />
        </div>
      </Card>

      <Card className="border-burgundy-200 p-5">
        <h2 className="mb-1 text-sm font-semibold text-burgundy-700">{t("settings.dangerZoneTitle")}</h2>
        <p className="mb-3 text-xs text-sand-500">{t("settings.dangerZoneDescription")}</p>
        <Button variant="danger" size="sm" onClick={() => setResetConfirm(true)}>
          {t("settings.deleteAllData")}
        </Button>
      </Card>

      <p className="text-center text-xs text-sand-400">
        {t("settings.savedFooter", { date: formatDate(new Date().toISOString(), lang) })}
      </p>

      <ConfirmDialog
        open={startSeasonConfirm}
        danger={false}
        title={t("settings.startNextSeason", { year: activeSeason.year + 1 })}
        message={t("settings.confirmStartNextSeason", { year: activeSeason.year + 1 })}
        confirmLabel={t("common.continue")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          setStartSeasonConfirm(false);
          handleStartNextSeason();
        }}
        onCancel={() => setStartSeasonConfirm(false)}
      />

      <ConfirmDialog
        open={!!deleteOccasionTarget}
        title={t("common.delete")}
        message={t("settings.confirmDeleteOccasion")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          if (deleteOccasionTarget) deleteOccasion(deleteOccasionTarget.id);
          setDeleteOccasionTarget(null);
          showToast(t("toast.deleted"));
        }}
        onCancel={() => setDeleteOccasionTarget(null)}
      />

      <ConfirmDialog
        open={!!deleteProfileTarget}
        title={t("common.delete")}
        message={deleteProfileTarget ? t("settings.confirmDeleteProfile", { name: deleteProfileTarget.name }) : ""}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          if (deleteProfileTarget) handleDeleteProfile(deleteProfileTarget);
          setDeleteProfileTarget(null);
        }}
        onCancel={() => setDeleteProfileTarget(null)}
      />

      <ConfirmDialog
        open={resetConfirm}
        title={t("settings.deleteAllData")}
        message={t("settings.confirmReset")}
        confirmLabel={t("settings.deleteAllData")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          setResetConfirm(false);
          handleReset();
        }}
        onCancel={() => setResetConfirm(false)}
      />
    </div>
  );
}
