"use client";

import type { GiftIdea, GiftStatus } from "@/types";
import { GIFT_STATUS_ORDER } from "@/types";
import { formatDate, isPast, isSoon } from "@/lib/dates";
import { formatMoney } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { Badge, IconButton, Select } from "./ui";
import { EditIcon, EyeOffIcon, TrashIcon } from "./icons";
import { GiftStatusBadge, PriorityBadge } from "./badges";

export function GiftCard({
  gift,
  personName,
  hiddenFromName,
  onEdit,
  onDelete,
  onStatusChange,
}: {
  gift: GiftIdea;
  personName?: string;
  hiddenFromName?: string;
  onEdit: () => void;
  onDelete: () => void;
  onStatusChange: (status: GiftStatus) => void;
}) {
  const { t, lang } = useTranslation();
  const deadlineUrgent = gift.status !== "ordered" && gift.status !== "delivered" && gift.status !== "wrapped" && gift.status !== "given" && (isPast(gift.orderDeadline) || isSoon(gift.orderDeadline));

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-sand-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-sand-900">{gift.title}</p>
            {personName ? <Badge tone="neutral">{personName}</Badge> : null}
          </div>
          {gift.description ? <p className="mt-0.5 text-sm text-sand-500">{gift.description}</p> : null}
        </div>
        <div className="flex shrink-0 gap-1">
          <IconButton onClick={onEdit} aria-label={t("common.edit")}>
            <EditIcon className="h-4 w-4" />
          </IconButton>
          <IconButton onClick={onDelete} aria-label={t("common.delete")}>
            <TrashIcon className="h-4 w-4" />
          </IconButton>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <GiftStatusBadge status={gift.status} />
        <PriorityBadge priority={gift.priority} />
        {typeof gift.price === "number" ? <Badge tone="neutral">{formatMoney(gift.price, gift.currency, lang)}</Badge> : null}
        {gift.orderDeadline ? (
          <Badge tone={deadlineUrgent ? "burgundy" : "neutral"}>
            {t("gift.orderBy", { date: formatDate(gift.orderDeadline, lang) })}
          </Badge>
        ) : null}
        {hiddenFromName ? (
          <Badge tone="gold">
            <EyeOffIcon className="h-3 w-3" /> {t("gift.hiddenFrom", { name: hiddenFromName })}
          </Badge>
        ) : null}
      </div>

      {(gift.link || gift.storeHint) && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-sand-500">
          {gift.storeHint ? <span>{t("gift.storeNote", { store: gift.storeHint })}</span> : null}
          {gift.link ? (
            <a href={gift.link} target="_blank" rel="noopener noreferrer" className="font-medium text-pine-700 hover:underline">
              {t("gift.viewProduct")}
            </a>
          ) : null}
        </div>
      )}

      <div className="mt-1 flex items-center gap-2">
        <span className="text-xs text-sand-500">{t("gift.changeStatus")}</span>
        <Select
          value={gift.status}
          onChange={(e) => onStatusChange(e.target.value as GiftStatus)}
          className="w-auto py-1 text-xs"
        >
          {GIFT_STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {t(`giftStatus.${s}` as TranslationKey)}
            </option>
          ))}
        </Select>
      </div>
    </div>
  );
}
