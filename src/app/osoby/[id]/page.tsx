"use client";

import { useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, IconButton, Modal, PageLoader } from "@/components/ui";
import { PersonForm, type PersonFormValues } from "@/components/PersonForm";
import { GiftForm, type GiftFormValues } from "@/components/GiftForm";
import { GiftCard } from "@/components/GiftCard";
import { CalendarIcon, EditIcon, EyeOffIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { getInterestCategories } from "@/lib/giftSuggestions";
import { daysUntil, formatMonthDay, monthDayFromIso, nextOccurrence } from "@/lib/dates";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { useToast } from "@/lib/toast";
import type { GiftIdea, GiftStatus } from "@/types";

export default function PersonDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, activeSeason, updatePerson, deletePerson, addGift, updateGift, deleteGift, hydrated, profile } = useStore();
  const { t, lang } = useTranslation();
  const { showToast } = useToast();
  const interestCategories = getInterestCategories(t);

  const [editOpen, setEditOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [editingGift, setEditingGift] = useState<GiftIdea | null>(null);
  const [deletePersonConfirm, setDeletePersonConfirm] = useState(false);
  const [deleteGiftTarget, setDeleteGiftTarget] = useState<GiftIdea | null>(null);

  const person = data.people.find((p) => p.id === id);

  const seasonGifts = useMemo(
    () => data.gifts.filter((g) => g.personId === id && g.seasonId === activeSeason?.id),
    [data.gifts, id, activeSeason],
  );

  const pastGiftsBySeason = useMemo(() => {
    const otherSeasons = data.seasons.filter((s) => s.id !== activeSeason?.id);
    return otherSeasons
      .map((season) => ({
        season,
        gifts: data.gifts.filter((g) => g.personId === id && g.seasonId === season.id),
      }))
      .filter((entry) => entry.gifts.length > 0)
      .sort((a, b) => b.season.year - a.season.year);
  }, [data.seasons, data.gifts, id, activeSeason]);

  if (!hydrated) return <PageLoader />;

  if (!person) {
    return (
      <EmptyState
        title={t("osobaDetail.notFoundTitle")}
        description={t("osobaDetail.notFoundDescription")}
        action={<Button onClick={() => router.push("/osoby")}>{t("osobaDetail.backToList")}</Button>}
      />
    );
  }

  function handleEditPerson(values: PersonFormValues) {
    updatePerson(person!.id, values);
    setEditOpen(false);
  }

  function handleDeletePerson() {
    deletePerson(person!.id);
    showToast(t("toast.deleted"));
    router.push("/osoby");
  }

  function handleGiftSubmit(values: GiftFormValues) {
    if (editingGift) {
      updateGift(editingGift.id, values);
    } else if (activeSeason) {
      addGift({ ...values, seasonId: activeSeason.id });
    }
    setGiftModalOpen(false);
    setEditingGift(null);
  }

  function handleStatusChange(gift: GiftIdea, status: GiftStatus) {
    const patch: Partial<GiftIdea> = { status };
    if (status === "ordered" && !gift.orderedAt) patch.orderedAt = new Date().toISOString();
    if (status === "delivered" && !gift.deliveredAt) patch.deliveredAt = new Date().toISOString();
    if (status === "given" && !gift.givenAt) patch.givenAt = new Date().toISOString();
    updateGift(gift.id, patch);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar name={person.name} className="h-12 w-12 text-base" />
          <div>
            <h1 className="font-display text-2xl font-semibold text-sand-900">{person.name}</h1>
            {person.relation ? <p className="text-sm text-sand-500">{person.relation}</p> : null}
            {person.hiddenFromProfile ? (
              <Badge tone="gold" className="mt-1">
                <EyeOffIcon className="h-3 w-3" />
                {t("osobaDetail.hiddenFrom", { name: data.settings.profiles.find((p) => p.id === person.hiddenFromProfile)?.name ?? "" })}
              </Badge>
            ) : null}
          </div>
        </div>
        <div className="flex gap-1">
          <IconButton onClick={() => setEditOpen(true)} aria-label={t("common.edit")}>
            <EditIcon className="h-4 w-4" />
          </IconButton>
          <IconButton onClick={() => setDeletePersonConfirm(true)} aria-label={t("common.delete")}>
            <TrashIcon className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-1.5">
          {person.interests.length === 0 ? (
            <span className="text-sm text-sand-400">{t("osobaDetail.noInterests")}</span>
          ) : (
            person.interests.map((i) => (
              <Badge key={i} tone="pine">
                {interestCategories.find((c) => c.id === i)?.label ?? i}
              </Badge>
            ))
          )}
        </div>
        {person.birthday ? (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-gold-700">
            <CalendarIcon className="h-4 w-4" />
            {t("osobaDetail.birthdayPrefix", { date: formatMonthDay(monthDayFromIso(person.birthday), lang) })}{" "}
            {t("common.inDays", { count: daysUntil(nextOccurrence({ monthDay: monthDayFromIso(person.birthday) })) })}
          </p>
        ) : null}
        {person.notes ? <p className="mt-3 whitespace-pre-wrap text-sm text-sand-600">{person.notes}</p> : null}
        {profile && person.privateNotes?.[profile] ? (
          <p className="mt-3 flex items-start gap-1.5 whitespace-pre-wrap text-sm text-gold-700">
            <EyeOffIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <span className="font-semibold">{t("osobaDetail.privateNoteLabel")}:</span> {person.privateNotes[profile]}
            </span>
          </p>
        ) : null}
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-sand-800">
          {t("osobaDetail.ideasHeading", { season: activeSeason ? t("season.label", { year: activeSeason.year }) : "" })}
        </h2>
        <Button
          size="sm"
          onClick={() => {
            setEditingGift(null);
            setGiftModalOpen(true);
          }}
        >
          <PlusIcon className="h-4 w-4" /> {t("common.add")}
        </Button>
      </div>

      {seasonGifts.length === 0 ? (
        <EmptyState title={t("osobaDetail.emptyIdeasTitle")} description={t("osobaDetail.emptyIdeasDescription")} />
      ) : (
        <div className="flex flex-col gap-3">
          {seasonGifts.map((gift) => (
            <GiftCard
              key={gift.id}
              gift={gift}
              hiddenFromName={gift.hiddenFromProfile ? data.settings.profiles.find((p) => p.id === gift.hiddenFromProfile)?.name : undefined}
              onEdit={() => {
                setEditingGift(gift);
                setGiftModalOpen(true);
              }}
              onDelete={() => setDeleteGiftTarget(gift)}
              onStatusChange={(status) => handleStatusChange(gift, status)}
            />
          ))}
        </div>
      )}

      {pastGiftsBySeason.length > 0 && (
        <div className="mt-2">
          <h2 className="mb-2 font-display text-base font-semibold text-sand-800">{t("osobaDetail.archiveHeading")}</h2>
          <p className="mb-3 text-xs text-sand-500">{t("osobaDetail.archiveSubtitle")}</p>
          <div className="flex flex-col gap-3">
            {pastGiftsBySeason.map(({ season, gifts }) => (
              <Card key={season.id} className="p-4">
                <p className="mb-2 text-sm font-semibold text-sand-700">{t("season.label", { year: season.year })}</p>
                <ul className="flex flex-col gap-1">
                  {gifts.map((g) => (
                    <li key={g.id} className="flex items-center justify-between text-sm text-sand-600">
                      <span>{g.title}</span>
                      <Badge tone={g.status === "given" ? "pine" : "neutral"}>
                        {g.status === "given" ? t("osobaDetail.given") : t(`giftStatus.${g.status}` as TranslationKey)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={t("osobaDetail.editPersonModalTitle")}>
        <PersonForm initial={person} onSubmit={handleEditPerson} onCancel={() => setEditOpen(false)} />
      </Modal>

      <Modal
        open={giftModalOpen}
        onClose={() => {
          setGiftModalOpen(false);
          setEditingGift(null);
        }}
        title={editingGift ? t("gifts.editModalTitle") : t("gifts.newModalTitle")}
      >
        <GiftForm
          people={[person]}
          personId={person.id}
          initial={editingGift ?? undefined}
          onSubmit={handleGiftSubmit}
          onCancel={() => {
            setGiftModalOpen(false);
            setEditingGift(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={deletePersonConfirm}
        title={t("common.delete")}
        message={t("osobaDetail.confirmDeletePerson", { name: person.name })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          setDeletePersonConfirm(false);
          handleDeletePerson();
        }}
        onCancel={() => setDeletePersonConfirm(false)}
      />

      <ConfirmDialog
        open={!!deleteGiftTarget}
        title={t("common.delete")}
        message={t("common.confirmDeleteGiftIdea")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          if (deleteGiftTarget) deleteGift(deleteGiftTarget.id);
          setDeleteGiftTarget(null);
          showToast(t("toast.deleted"));
        }}
        onCancel={() => setDeleteGiftTarget(null)}
      />
    </div>
  );
}
