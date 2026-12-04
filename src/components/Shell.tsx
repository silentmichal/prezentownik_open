"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode } from "react";
import { DownloadIcon, GiftIcon, HomeIcon, ListIcon, SettingsIcon, SnowflakeIcon, UsersIcon } from "./icons";
import { useStore } from "@/lib/store";
import { useTranslation } from "@/lib/i18n";
import { useInstallPrompt } from "@/lib/install";
import type { TranslationKey } from "@/lib/i18n/translations/pl";

const NAV_ITEMS: { href: string; labelKey: TranslationKey; icon: typeof HomeIcon }[] = [
  { href: "/", labelKey: "nav.start", icon: HomeIcon },
  { href: "/osoby", labelKey: "nav.people", icon: UsersIcon },
  { href: "/prezenty", labelKey: "nav.gifts", icon: GiftIcon },
  { href: "/zadania", labelKey: "nav.tasks", icon: ListIcon },
  { href: "/ustawienia", labelKey: "nav.settings", icon: SettingsIcon },
];

export function Shell({ children }: { children: ReactNode }) {
  const rawPathname = usePathname();
  const pathname = rawPathname.length > 1 ? rawPathname.replace(/\/$/, "") : rawPathname;
  const { canInstall, install } = useInstallPrompt();
  const { activeSeason, hydrated, profile, profiles, data } = useStore();
  const { t } = useTranslation();
  const profileName = profile ? (hydrated ? data.settings.profiles : profiles).find((p) => p.id === profile)?.name : null;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-pine-900/5 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-pine-700 text-white">
              <SnowflakeIcon className="h-5 w-5" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-pine-900">Prezentownik</span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active ? "bg-pine-50 text-pine-800" : "text-sand-600 hover:bg-sand-100"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {t(item.labelKey)}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-2">
            {canInstall ? (
              <button
                type="button"
                onClick={install}
                className="inline-flex items-center gap-1.5 rounded-full bg-pine-700 px-3 py-1 text-xs font-semibold text-white hover:bg-pine-800"
              >
                <DownloadIcon className="h-3.5 w-3.5" />
                {t("install.button")}
              </button>
            ) : null}
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            {hydrated && activeSeason ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-300 bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-900">
                {t("season.label", { year: activeSeason.year })}
              </span>
            ) : null}
            {profileName ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-sand-200 bg-sand-50 px-3 py-1 text-xs font-semibold text-sand-700">
                {profileName}
              </span>
            ) : null}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-5 sm:px-6 sm:pb-10">
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-pine-900/5 bg-white/95 backdrop-blur-md sm:hidden">
        <div className="mx-auto flex max-w-5xl items-stretch justify-between px-2 py-1.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium ${
                  active ? "text-pine-700" : "text-sand-500"
                }`}
              >
                <item.icon className="h-5 w-5" />
                {t(item.labelKey)}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
