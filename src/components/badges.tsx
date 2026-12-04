import type { GiftStatus, Priority, TaskStatus } from "@/types";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { Badge, type BadgeTone } from "./ui";

// Status progressions are told through shade (neutral -> gold -> pine), not hue-switching —
// keeps the badge palette rationed to the brand's three accents.
const GIFT_STATUS_TONE: Record<GiftStatus, BadgeTone> = {
  idea: "neutral",
  decided: "gold",
  ordered: "gold",
  delivered: "pine",
  wrapped: "pine",
  given: "pine",
};

export function GiftStatusBadge({ status }: { status: GiftStatus }) {
  const { t } = useTranslation();
  return <Badge tone={GIFT_STATUS_TONE[status]}>{t(`giftStatus.${status}` as TranslationKey)}</Badge>;
}

const PRIORITY_TONE: Record<Priority, BadgeTone> = {
  low: "neutral",
  medium: "gold",
  high: "burgundy",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const { t } = useTranslation();
  return (
    <Badge tone={PRIORITY_TONE[priority]}>
      {t("priority.badgeLabel", { label: t(`priority.${priority}` as TranslationKey) })}
    </Badge>
  );
}

const TASK_STATUS_TONE: Record<TaskStatus, BadgeTone> = {
  todo: "neutral",
  in_progress: "gold",
  done: "pine",
};

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useTranslation();
  return <Badge tone={TASK_STATUS_TONE[status]}>{t(`taskStatus.${status}` as TranslationKey)}</Badge>;
}
