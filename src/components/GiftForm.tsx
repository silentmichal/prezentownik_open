"use client";

import { useMemo, useState } from "react";
import type { Currency, GiftIdea, GiftStatus, Person, Priority, ProfileId } from "@/types";
import { GIFT_STATUS_ORDER, PRIORITY_ORDER } from "@/types";
import { buildGiftSearchPrompt, buildGoogleSearchLink, buildLocalSearchLink, getInterestCategories, getSearchLinks } from "@/lib/giftSuggestions";
import { useStore } from "@/lib/store";
import { useToast } from "@/lib/toast";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { Button, Card, Input, Label, Select, Textarea } from "./ui";
import { CheckIcon, CopyIcon, MapPinIcon, SearchIcon, SparkleIcon } from "./icons";

export interface GiftFormValues {
  personId: string;
  title: string;
  description: string;
  category: string;
  price: number | undefined;
  currency: Currency;
  status: GiftStatus;
  priority: Priority;
  link: string;
  storeHint: string;
  orderDeadline: string;
  hiddenFromProfile: ProfileId | undefined;
}

export function GiftForm({
  people,
  personId,
  initial,
  onSubmit,
  onCancel,
}: {
  people: Person[];
  personId?: string;
  initial?: Partial<GiftIdea>;
  onSubmit: (values: GiftFormValues) => void;
  onCancel: () => void;
}) {
  const { data } = useStore();
  const { showToast } = useToast();
  const { t } = useTranslation();
  const interestCategories = getInterestCategories(t);
  const [selectedPersonId, setSelectedPersonId] = useState(personId ?? initial?.personId ?? people[0]?.id ?? "");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [price, setPrice] = useState<string>(initial?.price !== undefined ? String(initial.price) : "");
  const [currency, setCurrency] = useState<Currency>(initial?.currency ?? data.settings.currencies[0]);
  const [status, setStatus] = useState<GiftStatus>(initial?.status ?? "idea");
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "medium");
  const [link, setLink] = useState(initial?.link ?? "");
  const [storeHint, setStoreHint] = useState(initial?.storeHint ?? "");
  const [orderDeadline, setOrderDeadline] = useState(initial?.orderDeadline ?? "");
  const [hiddenFromProfile, setHiddenFromProfile] = useState<ProfileId | "">(initial?.hiddenFromProfile ?? "");
  const [copied, setCopied] = useState(false);

  const selectedPerson = people.find((p) => p.id === selectedPersonId);

  const ideasForPerson = useMemo(() => {
    if (!selectedPerson) return [];
    return interestCategories.filter((c) => selectedPerson.interests.includes(c.id)).flatMap((c) => c.ideas);
  }, [selectedPerson, interestCategories]);

  const primaryQuery = title.trim() || category.trim() || ideasForPerson[0] || "";
  const storeSearchLinks = useMemo(() => getSearchLinks(primaryQuery), [primaryQuery]);

  const richQueryParts = [primaryQuery];
  if (title.trim() && category.trim()) richQueryParts.push(category.trim());
  if (price.trim()) richQueryParts.push(t("giftForm.budgetQualifier", { price: price.trim(), currency }));
  const richQuery = richQueryParts.filter(Boolean).join(" ");

  const googleLink = buildGoogleSearchLink(richQuery);
  const localLink = buildLocalSearchLink(richQuery, t("giftForm.localButtonLabel"), t("giftForm.localNearMe"));

  const promptText = useMemo(() => {
    if (!selectedPerson) return "";
    return buildGiftSearchPrompt(
      {
        personName: selectedPerson.name,
        interests: selectedPerson.interests.map((id) => t(`interest.${id}.label` as TranslationKey)),
        idea: title,
        category,
        description,
        price: price.trim() ? Number(price) : undefined,
        currency,
        storeHint,
        orderDeadline,
      },
      {
        heading: t("giftPrompt.heading", { name: selectedPerson.name }),
        interestsLabel: t("giftPrompt.interestsLabel"),
        ideaLabel: t("giftPrompt.ideaLabel"),
        categoryLabel: t("giftPrompt.categoryLabel"),
        descriptionLabel: t("giftPrompt.descriptionLabel"),
        budgetLabel: t("giftPrompt.budgetLabel"),
        storeHintLabel: t("giftPrompt.storeHintLabel"),
        deadlineLabel: t("giftPrompt.deadlineLabel"),
        instruction: t("giftPrompt.instruction"),
      },
    );
  }, [selectedPerson, title, category, description, price, currency, storeHint, orderDeadline, t]);

  const copyPrompt = () => {
    navigator.clipboard
      .writeText(promptText)
      .then(() => {
        showToast(t("toast.promptCopied"));
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => showToast(t("toast.promptCopyFailed"), "error"));
  };

  const linkChipClass =
    "rounded-full border border-sand-300 bg-white px-3 py-1.5 text-sm font-medium text-sand-600 transition-colors hover:border-pine-500 hover:bg-pine-50 hover:text-pine-700";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim() || !selectedPersonId) return;
        onSubmit({
          personId: selectedPersonId,
          title: title.trim(),
          description: description.trim(),
          category: category.trim(),
          price: price.trim() ? Number(price) : undefined,
          currency,
          status,
          priority,
          link: link.trim(),
          storeHint: storeHint.trim(),
          orderDeadline,
          hiddenFromProfile: hiddenFromProfile || undefined,
        });
      }}
      className="flex flex-col gap-4"
    >
      {!personId && (
        <div>
          <Label htmlFor="gift-person">{t("giftForm.forWhomLabel")}</Label>
          <Select id="gift-person" value={selectedPersonId} onChange={(e) => setSelectedPersonId(e.target.value)} required>
            <option value="" disabled>
              {t("giftForm.choosePerson")}
            </option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
      )}

      <div>
        <Label htmlFor="gift-title">{t("giftForm.giftLabel")}</Label>
        <Input id="gift-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("giftForm.giftPlaceholder")} required autoFocus />
      </div>

      {selectedPerson && (
        <Card className="flex flex-col gap-4 border-sand-100 bg-sand-50/60 p-4 shadow-none">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-pine-100 text-pine-700">
              <SparkleIcon className="h-4 w-4" />
            </div>
            <p className="font-display text-sm font-semibold text-sand-800">{t("giftForm.assistantTitle")}</p>
          </div>

          {ideasForPerson.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-sand-400">
                {t("giftForm.suggestionsIntro", { name: selectedPerson.name })}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ideasForPerson.slice(0, 6).map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => setTitle(idea)}
                    className="rounded-full border border-pine-200 bg-pine-50 px-3 py-1.5 text-sm font-medium text-pine-800 transition-colors hover:border-pine-400 hover:bg-pine-100"
                  >
                    {idea}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-sand-400">{t("giftForm.suggestionsHint")}</p>
            </div>
          )}

          {primaryQuery && (
            <div className="flex flex-col gap-3">
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sand-400">
                  <SearchIcon className="h-3.5 w-3.5" /> {t("giftForm.searchOnlineLabel")}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {[...storeSearchLinks.pl, ...storeSearchLinks.no, ...(googleLink ? [googleLink] : [])].map((link) => (
                    <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className={linkChipClass}>
                      {link.name}
                    </a>
                  ))}
                </div>
              </div>
              {localLink ? (
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-sand-400">
                    <MapPinIcon className="h-3.5 w-3.5" /> {t("giftForm.searchLocalLabel")}
                  </p>
                  <a href={localLink.url} target="_blank" rel="noopener noreferrer" className={linkChipClass}>
                    {localLink.name}
                  </a>
                </div>
              ) : null}
            </div>
          )}

          <div className="flex items-center justify-between gap-3 rounded-xl border border-sand-200 bg-white p-3">
            <div className="min-w-0">
              <p className="text-sm font-medium text-sand-800">{t("giftForm.copyPromptLabel")}</p>
              <p className="text-xs text-sand-400">{t("giftForm.copyPromptHint")}</p>
            </div>
            <Button type="button" variant="secondary" size="sm" onClick={copyPrompt} className="shrink-0">
              {copied ? (
                <>
                  <CheckIcon className="h-4 w-4 text-pine-600" /> {t("common.copied")}
                </>
              ) : (
                <>
                  <CopyIcon className="h-4 w-4" /> {t("common.copy")}
                </>
              )}
            </Button>
          </div>
        </Card>
      )}

      <div>
        <Label htmlFor="gift-category">{t("giftForm.categoryLabel")}</Label>
        <Input id="gift-category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder={t("giftForm.categoryPlaceholder")} />
      </div>

      <div>
        <Label htmlFor="gift-description">{t("giftForm.descriptionLabel")}</Label>
        <Textarea id="gift-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder={t("giftForm.descriptionPlaceholder")} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="gift-price">{t("giftForm.priceLabel")}</Label>
          <Input id="gift-price" type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0" />
        </div>
        <div>
          <Label htmlFor="gift-currency">{t("giftForm.currencyLabel")}</Label>
          <Select id="gift-currency" value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
            {data.settings.currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="gift-status">{t("giftForm.statusLabel")}</Label>
          <Select id="gift-status" value={status} onChange={(e) => setStatus(e.target.value as GiftStatus)}>
            {GIFT_STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {t(`giftStatus.${s}` as TranslationKey)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="gift-priority">{t("giftForm.priorityLabel")}</Label>
          <Select id="gift-priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            {PRIORITY_ORDER.map((p) => (
              <option key={p} value={p}>
                {t(`priority.${p}` as TranslationKey)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="gift-deadline">{t("giftForm.deadlineLabel")}</Label>
        <Input id="gift-deadline" type="date" value={orderDeadline} onChange={(e) => setOrderDeadline(e.target.value)} />
      </div>

      <div>
        <Label htmlFor="gift-link">{t("giftForm.linkLabel")}</Label>
        <Input id="gift-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" />
      </div>

      <div>
        <Label htmlFor="gift-store">{t("giftForm.storeLabel")}</Label>
        <Input id="gift-store" value={storeHint} onChange={(e) => setStoreHint(e.target.value)} placeholder={t("giftForm.storePlaceholder")} />
      </div>

      <div>
        <Label htmlFor="gift-hidden-from">{t("giftForm.hideFromLabel")}</Label>
        <Select
          id="gift-hidden-from"
          value={hiddenFromProfile}
          onChange={(e) => setHiddenFromProfile(e.target.value as ProfileId | "")}
        >
          <option value="">{t("giftForm.hideFromNone")}</option>
          {data.settings.profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <p className="mt-1 text-xs text-sand-400">{t("giftForm.hideFromHint")}</p>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button type="submit">{t("common.save")}</Button>
      </div>
    </form>
  );
}
