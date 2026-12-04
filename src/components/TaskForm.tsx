"use client";

import { useState } from "react";
import type { Person, Priority, Task } from "@/types";
import { PRIORITY_ORDER } from "@/types";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { Button, Input, Label, Select, Textarea } from "./ui";

export interface TaskFormValues {
  title: string;
  owner: string;
  notes: string;
  dueDate: string;
  priority: Priority;
  relatedPersonId: string;
}

export function TaskForm({
  people,
  initial,
  onSubmit,
  onCancel,
}: {
  people: Person[];
  initial?: Partial<Task>;
  onSubmit: (values: TaskFormValues) => void;
  onCancel: () => void;
}) {
  const { t } = useTranslation();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [owner, setOwner] = useState(initial?.owner ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [dueDate, setDueDate] = useState(initial?.dueDate ?? "");
  const [priority, setPriority] = useState<Priority>(initial?.priority ?? "medium");
  const [relatedPersonId, setRelatedPersonId] = useState(initial?.relatedPersonId ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!title.trim()) return;
        onSubmit({ title: title.trim(), owner: owner.trim(), notes: notes.trim(), dueDate, priority, relatedPersonId });
      }}
      className="flex flex-col gap-4"
    >
      <div>
        <Label htmlFor="task-title">{t("taskForm.titleLabel")}</Label>
        <Input id="task-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("taskForm.titlePlaceholder")} required autoFocus />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="task-due">{t("taskForm.dueLabel")}</Label>
          <Input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="task-priority">{t("giftForm.priorityLabel")}</Label>
          <Select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            {PRIORITY_ORDER.map((p) => (
              <option key={p} value={p}>
                {t(`priority.${p}` as TranslationKey)}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div>
        <Label htmlFor="task-owner">{t("taskForm.ownerLabel")}</Label>
        <Input id="task-owner" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder={t("taskForm.ownerPlaceholder")} />
      </div>
      {people.length > 0 && (
        <div>
          <Label htmlFor="task-person">{t("taskForm.relatedPersonLabel")}</Label>
          <Select id="task-person" value={relatedPersonId} onChange={(e) => setRelatedPersonId(e.target.value)}>
            <option value="">—</option>
            {people.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div>
        <Label htmlFor="task-notes">{t("taskForm.notesLabel")}</Label>
        <Textarea id="task-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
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
