"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { christmasEve, daysUntil, formatDate, isPast, isSoon } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { useExchangeRate } from "@/lib/exchangeRates";
import { Badge, Button, Card, EmptyState, PageLoader, ProgressBar, StatTile } from "@/components/ui";
import type { GiftStatus } from "@/types";
import { GIFT_STATUS_ORDER } from "@/types";
import { CalendarIcon, GiftIcon, SparkleIcon, UsersIcon, WalletIcon } from "@/components/icons";
import { getUpcomingEntries } from "@/lib/occasions";
import { taskTitle } from "@/lib/defaultTasks";

const COMMITTED_STATUSES: GiftStatus[] = ["ordered", "delivered", "wrapped", "given"];

export default function DashboardPage() {
  const { data, activeSeason, hydrated } = useStore();
  const { t, lang } = useTranslation();
  const [currencyA, currencyB] = data.settings.currencies;
  const rateBtoA = useExchangeRate(currencyB, currencyA);

  const seasonGifts = useMemo(
    () => data.gifts.filter((g) => g.seasonId === activeSeason?.id),
    [data.gifts, activeSeason],
  );
  const seasonTasks = useMemo(
    () => data.tasks.filter((t) => t.seasonId === activeSeason?.id),
    [data.tasks, activeSeason],
  );

  const eve = activeSeason ? christmasEve(activeSeason.year) : null;
  const daysLeft = eve ? daysUntil(eve) : null;

  const totals = useMemo(() => {
    const planned: Record<string, number> = {};
    const spent: Record<string, number> = {};
    for (const g of seasonGifts) {
      if (typeof g.price !== "number") continue;
      planned[g.currency] = (planned[g.currency] ?? 0) + g.price;
      if (COMMITTED_STATUSES.includes(g.status)) spent[g.currency] = (spent[g.currency] ?? 0) + g.price;
    }
    return { planned, spent };
  }, [seasonGifts]);

  const statusCounts = useMemo(() => {
    const counts: Record<GiftStatus, number> = {
      idea: 0,
      decided: 0,
      ordered: 0,
      delivered: 0,
      wrapped: 0,
      given: 0,
    };
    for (const g of seasonGifts) counts[g.status] += 1;
    return counts;
  }, [seasonGifts]);

  const doneCount = statusCounts.wrapped + statusCounts.given;
  const donePct = seasonGifts.length > 0 ? Math.round((doneCount / seasonGifts.length) * 100) : 0;

  const overdueTasks = seasonTasks.filter((task) => task.status !== "done" && isPast(task.dueDate));
  const soonTasks = seasonTasks.filter((task) => task.status !== "done" && !isPast(task.dueDate) && isSoon(task.dueDate));
  const needsOrdering = seasonGifts.filter(
    (g) => (g.status === "idea" || g.status === "decided") && (isPast(g.orderDeadline) || isSoon(g.orderDeadline)),
  );

  const activePeople = data.people.filter((p) => !p.archived);
  const openTasksCount = seasonTasks.filter((task) => task.status !== "done").length;

  const upcomingOccasions = useMemo(() => getUpcomingEntries(data, t, 5), [data, t]);
  const urgentOccasions = upcomingOccasions.filter((o) => o.remind);

  const spentA = totals.spent[currencyA] ?? 0;
  const spentB = totals.spent[currencyB] ?? 0;
  const combinedTotal = rateBtoA !== null ? spentA + spentB * rateBtoA : null;

  const primaryBudget = activeSeason?.budget[currencyA];
  const primarySpent = totals.spent[currencyA] ?? 0;
  const primaryPlanned = totals.planned[currencyA] ?? 0;

  if (!hydrated) {
    return <PageLoader />;
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-pine-700">
              <SparkleIcon className="h-4 w-4 text-gold-500" />
              {activeSeason ? t("season.label", { year: activeSeason.year }) : null}
            </p>
            <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-sand-900 sm:text-4xl">
              {daysLeft !== null && daysLeft >= 0 ? (
                <>
                  <span className="text-pine-700">{daysLeft}</span> {t("dashboard.countdownSuffix", { count: daysLeft })}
                </>
              ) : (
                t("dashboard.merryChristmas")
              )}
            </h1>
            <p className="mt-1.5 text-sm text-sand-500">
              {t("dashboard.heroSubtitle")}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/offline.html`}
              download="Prezentownik-offline.html"
              className="inline-flex items-center justify-center rounded-xl border border-pine-700 px-4 py-2 text-sm font-semibold text-pine-700 hover:bg-pine-50"
            >
              {lang === "pl" ? "Pobierz wersję offline" : lang === "no" ? "Last ned offlineversjon" : "Download offline version"}
            </a>
            <Link href="/osoby">
              <Button>{t("dashboard.addPerson")}</Button>
            </Link>
            <Link href="/prezenty">
              <Button variant="secondary">{t("dashboard.addGift")}</Button>
            </Link>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile icon={<UsersIcon className="h-5 w-5" />} label={t("nav.people")} value={activePeople.length} />
        <StatTile icon={<GiftIcon className="h-5 w-5" />} label={t("stat.giftsReady")} value={`${donePct}%`} hint={`${doneCount}/${seasonGifts.length || 0}`} />
        <StatTile
          icon={<CalendarIcon className="h-5 w-5" />}
          label={t("stat.tasksOpen")}
          value={openTasksCount}
          hint={overdueTasks.length > 0 ? t("stat.overdueCount", { count: overdueTasks.length }) : t("stat.onTrack")}
        />
        <StatTile
          icon={<WalletIcon className="h-5 w-5" />}
          label={t("stat.budget", { currency: currencyA })}
          value={primaryBudget ? formatMoney(primarySpent, currencyA, lang) : formatMoney(primaryPlanned, currencyA, lang)}
          hint={primaryBudget ? t("stat.budgetOf", { amount: formatMoney(primaryBudget, currencyA, lang) }) : t("stat.budgetNoLimit")}
        />
      </div>

      {(overdueTasks.length > 0 || needsOrdering.length > 0 || urgentOccasions.length > 0) && (
        <Card className="border-burgundy-200 bg-burgundy-50/60 p-5">
          <h2 className="mb-2 text-sm font-semibold text-burgundy-800">{t("dashboard.needsAttention")}</h2>
          <ul className="flex flex-col gap-2 text-sm text-burgundy-900">
            {overdueTasks.map((task) => (
              <li key={task.id} className="flex items-center justify-between gap-3">
                <span>{t("dashboard.overdueTask", { title: taskTitle(task, t) })}</span>
                <Link href="/zadania" className="shrink-0 text-xs font-semibold underline">
                  {t("dashboard.goTo")}
                </Link>
              </li>
            ))}
            {needsOrdering.map((g) => (
              <li key={g.id} className="flex items-center justify-between gap-3">
                <span>{t("dashboard.orderSoon", { title: g.title, date: formatDate(g.orderDeadline, lang) })}</span>
                <Link href="/prezenty" className="shrink-0 text-xs font-semibold underline">
                  {t("dashboard.goTo")}
                </Link>
              </li>
            ))}
            {urgentOccasions.map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3">
                <span>
                  {o.title} – {o.daysUntil === 0 ? t("common.today") : t("common.inDays", { count: o.daysUntil })}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-display text-base font-semibold text-sand-800">{t("dashboard.seasonBudgetTitle")}</h2>
          {data.settings.currencies.map((cur) => {
            const budget = activeSeason?.budget[cur];
            const spent = totals.spent[cur] ?? 0;
            const planned = totals.planned[cur] ?? 0;
            if (!budget && !planned) return null;
            const pct = budget ? Math.min(100, Math.round((spent / budget) * 100)) : null;
            const overBudget = pct !== null && pct >= 100;
            return (
              <div key={cur} className="mb-4 last:mb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wide text-sand-400">{cur}</span>
                  {budget ? (
                    <span className={`text-xs font-medium ${overBudget ? "text-burgundy-600" : "text-sand-400"}`}>
                      {t("stat.budgetOf", { amount: formatMoney(budget, cur, lang) })}
                    </span>
                  ) : null}
                </div>
                <p className="font-display text-2xl font-semibold tracking-tight text-sand-900">
                  {formatMoney(spent, cur, lang)}
                </p>
                {budget ? (
                  <div className="mt-2">
                    <ProgressBar value={pct ?? 0} tone={overBudget ? "burgundy" : "pine"} />
                  </div>
                ) : (
                  <p className="mt-1 text-xs text-sand-400">{t("dashboard.plannedNoLimit", { amount: formatMoney(planned, cur, lang) })}</p>
                )}
              </div>
            );
          })}
          {Object.keys(totals.planned).length === 0 && !activeSeason?.budget[currencyA] && !activeSeason?.budget[currencyB] ? (
            <p className="text-sm text-sand-400">{t("dashboard.noBudgetYet")}</p>
          ) : null}
          {combinedTotal !== null && currencyA !== currencyB && (spentA > 0 || spentB > 0) ? (
            <p className="mt-2 text-sm text-sand-600">
              {t("dashboard.combinedTotal", { currency: currencyA, amount: formatMoney(combinedTotal, currencyA, lang) })}
              {rateBtoA !== null ? (
                <span className="ml-1 text-xs text-sand-400">
                  ({t("dashboard.combinedTotalRate", { from: currencyB, to: currencyA, rate: rateBtoA.toFixed(3) })})
                </span>
              ) : null}
            </p>
          ) : null}
          <Link href="/ustawienia" className="mt-1 inline-block text-xs font-semibold text-pine-700 hover:underline">
            {t("dashboard.setBudget")}
          </Link>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 font-display text-base font-semibold text-sand-800">{t("dashboard.giftProgressTitle")}</h2>
          {seasonGifts.length === 0 ? (
            <p className="text-sm text-sand-400">{t("dashboard.noGiftsSeason")}</p>
          ) : (
            <ul className="flex flex-col gap-1.5">
              {GIFT_STATUS_ORDER.map((status) => (
                <li key={status} className="flex items-center justify-between text-sm">
                  <span className="text-sand-600">{t(`giftStatus.${status}` as TranslationKey)}</span>
                  <Badge tone="neutral">{statusCounts[status]}</Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {soonTasks.length > 0 && (
          <Card className="p-5">
            <h2 className="mb-3 font-display text-base font-semibold text-sand-800">{t("dashboard.upcomingTasksTitle")}</h2>
            <ul className="flex flex-col gap-2">
              {soonTasks.map((task) => (
                <li key={task.id} className="flex items-center justify-between text-sm">
                  <span className="text-sand-700">{taskTitle(task, t)}</span>
                  <Badge tone="gold">{formatDate(task.dueDate, lang)}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {upcomingOccasions.length > 0 && (
          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-1.5 font-display text-base font-semibold text-sand-800">
              <SparkleIcon className="h-4 w-4 text-gold-500" /> {t("dashboard.upcomingOccasionsTitle")}
            </h2>
            <ul className="flex flex-col gap-2">
              {upcomingOccasions.map((o) => (
                <li key={o.id} className="flex items-center justify-between text-sm">
                  <span className="text-sand-700">{o.title}</span>
                  <Badge tone={o.remind ? "gold" : "neutral"}>
                    {o.daysUntil === 0 ? t("common.today") : t("common.inDays", { count: o.daysUntil })}
                  </Badge>
                </li>
              ))}
            </ul>
            <Link href="/ustawienia" className="mt-3 inline-block text-xs font-semibold text-pine-700 hover:underline">
              {t("dashboard.manageOccasions")}
            </Link>
          </Card>
        )}
      </div>

      {seasonGifts.length === 0 && activePeople.length === 0 && (
        <EmptyState
          icon={<SparkleIcon className="h-5 w-5" />}
          title={t("dashboard.emptyTitle")}
          description={t("dashboard.emptyDescription")}
          action={
            <Link href="/osoby">
              <Button>{t("dashboard.addFirstPerson")}</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
