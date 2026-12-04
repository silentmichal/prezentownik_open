"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { Avatar, Badge, Button, Card, EmptyState, Modal, PageLoader, ProgressBar } from "@/components/ui";
import { PersonForm, type PersonFormValues } from "@/components/PersonForm";
import { CalendarIcon, EyeOffIcon, PlusIcon, UsersIcon } from "@/components/icons";
import { getInterestCategories } from "@/lib/giftSuggestions";
import { daysUntil, monthDayFromIso, nextOccurrence } from "@/lib/dates";
import { useTranslation } from "@/lib/i18n";

export default function PeoplePage() {
  const { data, activeSeason, addPerson, hydrated } = useStore();
  const { t } = useTranslation();
  const interestCategories = getInterestCategories(t);
  const [modalOpen, setModalOpen] = useState(false);

  const seasonGifts = useMemo(
    () => data.gifts.filter((g) => g.seasonId === activeSeason?.id),
    [data.gifts, activeSeason],
  );

  const people = data.people.filter((p) => !p.archived);

  function handleSubmit(values: PersonFormValues) {
    addPerson(values);
    setModalOpen(false);
  }

  if (!hydrated) return <PageLoader />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-sand-900">{t("nav.people")}</h1>
          <p className="text-sm text-sand-500">{t("osoby.subtitle")}</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <PlusIcon className="h-4 w-4" /> {t("dashboard.addPerson")}
        </Button>
      </div>

      {people.length === 0 ? (
        <EmptyState
          icon={<UsersIcon className="h-5 w-5" />}
          title={t("osoby.emptyTitle")}
          description={t("osoby.emptyDescription")}
          action={<Button onClick={() => setModalOpen(true)}>{t("dashboard.addPerson")}</Button>}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {people.map((person) => {
            const gifts = seasonGifts.filter((g) => g.personId === person.id);
            const given = gifts.filter((g) => g.status === "given" || g.status === "wrapped").length;
            const pct = gifts.length > 0 ? Math.round((given / gifts.length) * 100) : 0;
            return (
              <Link key={person.id} href={`/osoby/osoba?id=${encodeURIComponent(person.id)}`}>
                <Card className="flex h-full flex-col gap-3 p-4 transition-colors hover:border-pine-200">
                  <div className="flex items-center gap-3">
                    <Avatar name={person.name} />
                    <div className="min-w-0">
                      <p className="truncate font-display font-semibold text-sand-900">{person.name}</p>
                      {person.relation ? <span className="text-xs text-sand-400">{person.relation}</span> : null}
                    </div>
                  </div>
                  {person.hiddenFromProfile ? (
                    <Badge tone="gold">
                      <EyeOffIcon className="h-3 w-3" />
                      {t("osobaDetail.hiddenFrom", { name: data.settings.profiles.find((p) => p.id === person.hiddenFromProfile)?.name ?? "" })}
                    </Badge>
                  ) : null}
                  <div className="flex flex-wrap gap-1">
                    {person.interests.slice(0, 4).map((i) => (
                      <Badge key={i} tone="neutral">
                        {interestCategories.find((c) => c.id === i)?.label ?? i}
                      </Badge>
                    ))}
                  </div>
                  {person.birthday ? (
                    <p className="flex items-center gap-1 text-xs text-gold-700">
                      <CalendarIcon className="h-3.5 w-3.5" />
                      {t("osoby.birthdayInDays", {
                        count: daysUntil(nextOccurrence({ monthDay: monthDayFromIso(person.birthday) })),
                      })}
                    </p>
                  ) : null}
                  <div className="mt-auto">
                    {gifts.length === 0 ? (
                      <p className="text-xs text-sand-500">{t("osoby.noIdeasYet")}</p>
                    ) : (
                      <>
                        <p className="mb-1 text-xs text-sand-500">
                          {t("osoby.ideaCountLine", { count: gifts.length, given, total: gifts.length })}
                        </p>
                        <ProgressBar value={pct} />
                      </>
                    )}
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t("osoby.newPersonModalTitle")}>
        <PersonForm onSubmit={handleSubmit} onCancel={() => setModalOpen(false)} />
      </Modal>
    </div>
  );
}
