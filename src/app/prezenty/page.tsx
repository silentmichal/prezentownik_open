"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { useStore } from "@/lib/store";
import { Badge, Button, ConfirmDialog, EmptyState, IconButton, Modal, PageLoader, Select } from "@/components/ui";
import { GiftForm, type GiftFormValues } from "@/components/GiftForm";
import { GiftCard } from "@/components/GiftCard";
import { ArrowRightIcon, EditIcon, EyeOffIcon, GiftIcon, GripIcon, LayoutGridIcon, ListIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { PriorityBadge } from "@/components/badges";
import { formatDate, isPast, isSoon } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { useToast } from "@/lib/toast";
import type { GiftIdea, GiftStatus } from "@/types";
import { GIFT_STATUS_ORDER } from "@/types";

const COLUMN_ACCENT: Record<GiftStatus, string> = {
  idea: "border-t-sand-300",
  decided: "border-t-gold-400",
  ordered: "border-t-gold-600",
  delivered: "border-t-pine-400",
  wrapped: "border-t-pine-600",
  given: "border-t-pine-800",
};

export default function GiftsPage() {
  const { data, activeSeason, addGift, updateGift, deleteGift, hydrated } = useStore();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGift, setEditingGift] = useState<GiftIdea | null>(null);
  const [statusFilter, setStatusFilter] = useState<GiftStatus | "all">("all");
  const [personFilter, setPersonFilter] = useState<string>("all");
  const [view, setView] = useState<"board" | "list">("board");
  const [deleteGiftTarget, setDeleteGiftTarget] = useState<GiftIdea | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  const activePeople = useMemo(() => data.people.filter((p) => !p.archived), [data.people]);

  const seasonGifts = useMemo(
    () => data.gifts.filter((g) => g.seasonId === activeSeason?.id),
    [data.gifts, activeSeason],
  );

  const filteredGifts = useMemo(() => {
    return seasonGifts
      .filter((g) => statusFilter === "all" || g.status === statusFilter)
      .filter((g) => personFilter === "all" || g.personId === personFilter)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }, [seasonGifts, statusFilter, personFilter]);

  function personName(id: string) {
    return activePeople.find((p) => p.id === id)?.name ?? "—";
  }

  function hiddenFromName(gift: GiftIdea) {
    return gift.hiddenFromProfile ? data.settings.profiles.find((p) => p.id === gift.hiddenFromProfile)?.name : undefined;
  }

  function handleSubmit(values: GiftFormValues) {
    if (editingGift) {
      updateGift(editingGift.id, values);
    } else if (activeSeason) {
      addGift({ ...values, seasonId: activeSeason.id });
    }
    setModalOpen(false);
    setEditingGift(null);
  }

  function applyStatus(gift: GiftIdea, status: GiftStatus) {
    const patch: Partial<GiftIdea> = { status };
    if (status === "ordered" && !gift.orderedAt) patch.orderedAt = new Date().toISOString();
    if (status === "delivered" && !gift.deliveredAt) patch.deliveredAt = new Date().toISOString();
    if (status === "given" && !gift.givenAt) patch.givenAt = new Date().toISOString();
    updateGift(gift.id, patch);
  }

  function handleDragStart(event: DragStartEvent) {
    setDraggingId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    setDraggingId(null);
    const { active, over } = event;
    if (!over) return;
    const newStatus = over.id as GiftStatus;
    const gift = seasonGifts.find((g) => g.id === active.id);
    if (gift && gift.status !== newStatus) applyStatus(gift, newStatus);
  }

  if (!hydrated) return <PageLoader />;

  if (activePeople.length === 0) {
    return (
      <EmptyState
        icon={<GiftIcon className="h-5 w-5" />}
        title={t("gifts.emptyNoPeopleTitle")}
        description={t("gifts.emptyNoPeopleDescription")}
      />
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold text-sand-900">{t("nav.gifts")}</h1>
          <p className="text-sm text-sand-500">{activeSeason ? t("season.label", { year: activeSeason.year }) : null}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-sand-300 bg-white p-0.5">
            <button
              onClick={() => setView("board")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                view === "board" ? "bg-pine-700 text-white" : "text-sand-500 hover:bg-sand-50"
              }`}
            >
              <LayoutGridIcon className="h-4 w-4" /> {t("gifts.board")}
            </button>
            <button
              onClick={() => setView("list")}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                view === "list" ? "bg-pine-700 text-white" : "text-sand-500 hover:bg-sand-50"
              }`}
            >
              <ListIcon className="h-4 w-4" /> {t("gifts.list")}
            </button>
          </div>
          <Button
            onClick={() => {
              setEditingGift(null);
              setModalOpen(true);
            }}
          >
            <PlusIcon className="h-4 w-4" /> {t("common.add")}
          </Button>
        </div>
      </div>

      {view === "list" && (
        <div className="flex flex-wrap gap-2">
          <Select value={personFilter} onChange={(e) => setPersonFilter(e.target.value)} className="w-auto">
            <option value="all">{t("gifts.allPeople")}</option>
            {activePeople.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as GiftStatus | "all")} className="w-auto">
            <option value="all">{t("gifts.allStatuses")}</option>
            {GIFT_STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {t(`giftStatus.${s}` as TranslationKey)}
              </option>
            ))}
          </Select>
        </div>
      )}

      {seasonGifts.length === 0 ? (
        <EmptyState icon={<GiftIcon className="h-5 w-5" />} title={t("gifts.emptyNoGiftsTitle")} description={t("gifts.emptyNoGiftsDescription")} />
      ) : view === "board" ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            {GIFT_STATUS_ORDER.map((status) => {
              const columnGifts = seasonGifts.filter((g) => g.status === status);
              const statusIndex = GIFT_STATUS_ORDER.indexOf(status);
              return (
                <KanbanColumn key={status} status={status} count={columnGifts.length}>
                  {columnGifts.map((gift) => {
                    const urgent =
                      status !== "ordered" && status !== "delivered" && status !== "wrapped" && status !== "given"
                        ? isPast(gift.orderDeadline) || isSoon(gift.orderDeadline)
                        : false;
                    const next = GIFT_STATUS_ORDER[statusIndex + 1];
                    return (
                      <KanbanCard
                        key={gift.id}
                        gift={gift}
                        personName={personName(gift.personId)}
                        hiddenFromName={hiddenFromName(gift)}
                        urgent={urgent}
                        next={next}
                        onNext={next ? () => applyStatus(gift, next) : undefined}
                        onEdit={() => {
                          setEditingGift(gift);
                          setModalOpen(true);
                        }}
                        onDelete={() => setDeleteGiftTarget(gift)}
                      />
                    );
                  })}
                  {columnGifts.length === 0 ? <p className="py-3 text-center text-xs text-sand-300">—</p> : null}
                </KanbanColumn>
              );
            })}
          </div>
          <DragOverlay>
            {(() => {
              const gift = draggingId ? seasonGifts.find((g) => g.id === draggingId) : undefined;
              if (!gift) return null;
              return (
                <div className="w-64 rounded-lg border border-pine-300 bg-white p-3 shadow-lg">
                  <p className="text-sm font-medium text-sand-900">{gift.title}</p>
                  <p className="mt-0.5 text-xs text-sand-500">{personName(gift.personId)}</p>
                </div>
              );
            })()}
          </DragOverlay>
        </DndContext>
      ) : filteredGifts.length === 0 ? (
        <EmptyState title={t("gifts.emptyFilteredTitle")} />
      ) : (
        <div className="flex flex-col gap-3">
          {filteredGifts.map((gift) => (
            <GiftCard
              key={gift.id}
              gift={gift}
              personName={personName(gift.personId)}
              hiddenFromName={hiddenFromName(gift)}
              onEdit={() => {
                setEditingGift(gift);
                setModalOpen(true);
              }}
              onDelete={() => setDeleteGiftTarget(gift)}
              onStatusChange={(status) => applyStatus(gift, status)}
            />
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingGift(null);
        }}
        title={editingGift ? t("gifts.editModalTitle") : t("gifts.newModalTitle")}
      >
        <GiftForm
          people={activePeople}
          initial={editingGift ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditingGift(null);
          }}
        />
      </Modal>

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

function KanbanColumn({ status, count, children }: { status: GiftStatus; count: number; children: ReactNode }) {
  const { t } = useTranslation();
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={`flex w-64 shrink-0 flex-col gap-2 rounded-xl border border-t-4 border-sand-200 bg-white/70 p-3 transition-colors ${COLUMN_ACCENT[status]} ${
        isOver ? "bg-pine-50 ring-2 ring-inset ring-pine-300" : ""
      }`}
    >
      <div className="flex items-center justify-between px-1">
        <p className="text-sm font-semibold text-sand-700">{t(`giftStatus.${status}` as TranslationKey)}</p>
        <Badge tone="neutral">{count}</Badge>
      </div>
      <div className="flex flex-col gap-2">{children}</div>
    </div>
  );
}

function KanbanCard({
  gift,
  personName,
  hiddenFromName,
  urgent,
  next,
  onNext,
  onEdit,
  onDelete,
}: {
  gift: GiftIdea;
  personName: string;
  hiddenFromName?: string;
  urgent: boolean;
  next: GiftStatus | undefined;
  onNext?: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t, lang } = useTranslation();
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({ id: gift.id });
  const style = transform ? { transform: CSS.Translate.toString(transform) } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border border-sand-200 bg-white p-3 shadow-sm ${isDragging ? "opacity-40" : ""}`}
    >
      <div className="flex items-start justify-between gap-1">
        <p className="text-sm font-medium text-sand-900">{gift.title}</p>
        <div className="flex shrink-0 -mr-1 -mt-1 items-center">
          <button
            ref={setActivatorNodeRef}
            {...attributes}
            {...listeners}
            aria-label={t("gifts.dragHandle")}
            className="touch-none flex h-8 w-8 cursor-grab items-center justify-center rounded-lg text-sand-400 transition-colors hover:bg-sand-100 hover:text-sand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-300 active:cursor-grabbing"
          >
            <GripIcon className="h-4 w-4" />
          </button>
          <IconButton onClick={onEdit} aria-label={t("common.edit")} className="h-6 w-6">
            <EditIcon className="h-3.5 w-3.5" />
          </IconButton>
          <IconButton onClick={onDelete} aria-label={t("common.delete")} className="h-6 w-6">
            <TrashIcon className="h-3.5 w-3.5" />
          </IconButton>
        </div>
      </div>
      <p className="mt-0.5 text-xs text-sand-500">{personName}</p>
      <div className="mt-2 flex flex-wrap items-center gap-1">
        <PriorityBadge priority={gift.priority} />
        {typeof gift.price === "number" ? <Badge tone="neutral">{formatMoney(gift.price, gift.currency, lang)}</Badge> : null}
        {hiddenFromName ? (
          <Badge tone="gold">
            <EyeOffIcon className="h-3 w-3" /> {t("gift.hiddenFrom", { name: hiddenFromName })}
          </Badge>
        ) : null}
      </div>
      {gift.orderDeadline ? (
        <p className={`mt-1.5 text-xs font-medium ${urgent ? "text-burgundy-600" : "text-sand-400"}`}>
          {t("gift.orderBy", { date: formatDate(gift.orderDeadline, lang) })}
        </p>
      ) : null}
      {next && onNext ? (
        <button
          onClick={onNext}
          className="mt-2 flex w-full items-center justify-center gap-1 rounded-md bg-sand-50 py-1 text-xs font-medium text-sand-600 transition-colors hover:bg-pine-50 hover:text-pine-700"
        >
          {t(`giftStatus.${next}` as TranslationKey)} <ArrowRightIcon className="h-3 w-3" />
        </button>
      ) : null}
    </div>
  );
}
