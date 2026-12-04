"use client";

import { useState } from "react";
import type { Person, ProfileId } from "@/types";
import { getInterestCategories } from "@/lib/giftSuggestions";
import { useStore } from "@/lib/store";
import { useTranslation } from "@/lib/i18n";
import { Button, Input, Label, Select, Textarea } from "./ui";

export interface PersonFormValues {
  name: string;
  relation: string;
  interests: string[];
  notes: string;
  birthday: string;
  birthdayReminderDays: number;
  hiddenFromProfile: ProfileId | undefined;
  privateNotes: Partial<Record<ProfileId, string>> | undefined;
}

export function PersonForm({
  initial,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<Person>;
  onSubmit: (values: PersonFormValues) => void;
  onCancel: () => void;
}) {
  const { data, profile } = useStore();
  const { t } = useTranslation();
  const interestCategories = getInterestCategories(t);
  const [name, setName] = useState(initial?.name ?? "");
  const [relation, setRelation] = useState(initial?.relation ?? "");
  const [interests, setInterests] = useState<string[]>(initial?.interests ?? []);
  const [customInterest, setCustomInterest] = useState("");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [birthday, setBirthday] = useState(initial?.birthday ?? "");
  const [birthdayReminderDays, setBirthdayReminderDays] = useState(String(initial?.birthdayReminderDays ?? 7));
  const [hiddenFromProfile, setHiddenFromProfile] = useState<ProfileId | "">(initial?.hiddenFromProfile ?? "");
  const [privateNote, setPrivateNote] = useState(profile ? initial?.privateNotes?.[profile] ?? "" : "");

  function toggleInterest(id: string) {
    setInterests((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  }

  function addCustomInterest() {
    const value = customInterest.trim();
    if (!value) return;
    if (!interests.includes(value)) setInterests((prev) => [...prev, value]);
    setCustomInterest("");
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!name.trim()) return;
        onSubmit({
          name: name.trim(),
          relation: relation.trim(),
          interests,
          notes: notes.trim(),
          birthday,
          birthdayReminderDays: Number(birthdayReminderDays) || 7,
          hiddenFromProfile: hiddenFromProfile || undefined,
          privateNotes: profile ? { [profile]: privateNote.trim() || undefined } : undefined,
        });
      }}
      className="flex flex-col gap-4"
    >
      <div>
        <Label htmlFor="person-name">{t("personForm.nameLabel")}</Label>
        <Input id="person-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("personForm.namePlaceholder")} required autoFocus />
      </div>
      <div>
        <Label htmlFor="person-relation">{t("personForm.relationLabel")}</Label>
        <Input id="person-relation" value={relation} onChange={(e) => setRelation(e.target.value)} placeholder={t("personForm.relationPlaceholder")} />
      </div>
      <div>
        <Label>{t("personForm.interestsLabel")}</Label>
        <div className="flex flex-wrap gap-1.5">
          {interestCategories.map((cat) => {
            const active = interests.includes(cat.id);
            return (
              <button
                type="button"
                key={cat.id}
                onClick={() => toggleInterest(cat.id)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active ? "border-pine-700 bg-pine-700 text-white" : "border-sand-300 text-sand-600 hover:bg-sand-50"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <Input
            value={customInterest}
            onChange={(e) => setCustomInterest(e.target.value)}
            placeholder={t("personForm.customInterestPlaceholder")}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addCustomInterest();
              }
            }}
          />
          <Button type="button" variant="secondary" onClick={addCustomInterest}>
            {t("common.add")}
          </Button>
        </div>
        {interests.filter((i) => !interestCategories.some((c) => c.id === i)).length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {interests
              .filter((i) => !interestCategories.some((c) => c.id === i))
              .map((i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => toggleInterest(i)}
                  className="rounded-full border border-pine-700 bg-pine-700 px-3 py-1 text-xs font-medium text-white"
                >
                  {i} ×
                </button>
              ))}
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="person-birthday">{t("personForm.birthdayLabel")}</Label>
          <Input id="person-birthday" type="date" value={birthday} onChange={(e) => setBirthday(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="person-birthday-reminder">{t("personForm.birthdayReminderLabel")}</Label>
          <Input
            id="person-birthday-reminder"
            type="number"
            min="0"
            max="60"
            value={birthdayReminderDays}
            onChange={(e) => setBirthdayReminderDays(e.target.value)}
            disabled={!birthday}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="person-notes">{t("personForm.notesLabel")}</Label>
        <Textarea id="person-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} placeholder={t("personForm.notesPlaceholder")} />
      </div>
      <div>
        <Label htmlFor="person-private-note">{t("personForm.privateNoteLabel")}</Label>
        <Textarea
          id="person-private-note"
          value={privateNote}
          onChange={(e) => setPrivateNote(e.target.value)}
          rows={2}
          placeholder={t("personForm.privateNotePlaceholder")}
        />
        <p className="mt-1 text-xs text-sand-400">{t("personForm.privateNoteHint")}</p>
      </div>
      <div>
        <Label htmlFor="person-hidden-from">{t("personForm.hideFromLabel")}</Label>
        <Select
          id="person-hidden-from"
          value={hiddenFromProfile}
          onChange={(e) => setHiddenFromProfile(e.target.value as ProfileId | "")}
        >
          <option value="">{t("personForm.hideFromNone")}</option>
          {data.settings.profiles.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </Select>
        <p className="mt-1 text-xs text-sand-400">{t("personForm.hideFromHint")}</p>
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
