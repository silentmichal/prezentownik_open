"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Button, Card, ConfirmDialog, EmptyState, IconButton, Modal, PageLoader } from "@/components/ui";
import { TaskForm, type TaskFormValues } from "@/components/TaskForm";
import { PriorityBadge } from "@/components/badges";
import { EditIcon, ListIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { daysBetween, formatDate, isPast } from "@/lib/dates";
import { taskTitle, taskNotes } from "@/lib/defaultTasks";
import { useTranslation } from "@/lib/i18n";
import type { TranslationKey } from "@/lib/i18n/translations/pl";
import { useToast } from "@/lib/toast";
import type { Task } from "@/types";

type Bucket = "overdue" | "today" | "week" | "later" | "nodate" | "done";

function bucketOf(task: Task): Bucket {
  if (task.status === "done") return "done";
  if (!task.dueDate) return "nodate";
  const diff = daysBetween(new Date(), new Date(task.dueDate));
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  if (diff <= 7) return "week";
  return "later";
}

const BUCKET_ORDER: Bucket[] = ["overdue", "today", "week", "later", "nodate", "done"];

export default function TasksPage() {
  const { data, activeSeason, addTask, updateTask, deleteTask, hydrated } = useStore();
  const { t, lang } = useTranslation();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteTaskTarget, setDeleteTaskTarget] = useState<Task | null>(null);

  const activePeople = data.people.filter((p) => !p.archived);

  const seasonTasks = useMemo(
    () => data.tasks.filter((t) => t.seasonId === activeSeason?.id),
    [data.tasks, activeSeason],
  );

  const grouped = useMemo(() => {
    const map = new Map<Bucket, Task[]>();
    for (const bucket of BUCKET_ORDER) map.set(bucket, []);
    for (const task of seasonTasks) map.get(bucketOf(task))!.push(task);
    for (const list of map.values()) list.sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
    return map;
  }, [seasonTasks]);

  function handleSubmit(values: TaskFormValues) {
    const patch = { ...values, relatedPersonId: values.relatedPersonId || undefined };
    if (editingTask) {
      updateTask(editingTask.id, patch);
    } else if (activeSeason) {
      addTask({ ...patch, seasonId: activeSeason.id, status: "todo" });
    }
    setModalOpen(false);
    setEditingTask(null);
  }

  function toggleDone(task: Task) {
    updateTask(task.id, { status: task.status === "done" ? "todo" : "done" });
  }

  if (!hydrated) return <PageLoader />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-sand-900">{t("tasks.title")}</h1>
          <p className="text-sm text-sand-500">{t("tasks.subtitle")}</p>
        </div>
        <Button
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
        >
          <PlusIcon className="h-4 w-4" /> {t("tasks.add")}
        </Button>
      </div>

      {seasonTasks.length === 0 ? (
        <EmptyState icon={<ListIcon className="h-5 w-5" />} title={t("tasks.empty")} />
      ) : (
        <div className="flex flex-col gap-6">
          {BUCKET_ORDER.filter((b) => (grouped.get(b)?.length ?? 0) > 0).map((bucket) => (
            <div key={bucket}>
              <h2
                className={`mb-2 text-xs font-semibold uppercase tracking-wide ${
                  bucket === "overdue" ? "text-burgundy-600" : bucket === "today" ? "text-gold-700" : "text-sand-400"
                }`}
              >
                {t(`bucket.${bucket}` as TranslationKey)} · {grouped.get(bucket)!.length}
              </h2>
              <div className="flex flex-col gap-2">
                {grouped.get(bucket)!.map((task) => {
                  const overdue = task.status !== "done" && isPast(task.dueDate);
                  const notes = taskNotes(task, t);
                  return (
                    <Card key={task.id} className={`flex items-start gap-3 p-4 ${overdue ? "border-burgundy-200" : ""}`}>
                      <input
                        type="checkbox"
                        checked={task.status === "done"}
                        onChange={() => toggleDone(task)}
                        className="mt-1 h-4 w-4 shrink-0 accent-pine-700"
                        aria-label={t("tasks.markDone")}
                      />
                      <div className="flex-1">
                        <p className={`font-medium ${task.status === "done" ? "text-sand-400 line-through" : "text-sand-900"}`}>
                          {taskTitle(task, t)}
                        </p>
                        {notes ? <p className="mt-0.5 text-sm text-sand-500">{notes}</p> : null}
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <PriorityBadge priority={task.priority} />
                          {task.dueDate ? (
                            <span className={`text-xs font-medium ${overdue ? "text-burgundy-600" : "text-sand-500"}`}>
                              {t("tasks.dueLabel", { date: formatDate(task.dueDate, lang) })}
                            </span>
                          ) : null}
                          {task.owner ? <span className="text-xs text-sand-500">· {task.owner}</span> : null}
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <IconButton
                          onClick={() => {
                            setEditingTask(task);
                            setModalOpen(true);
                          }}
                          aria-label={t("common.edit")}
                        >
                          <EditIcon className="h-4 w-4" />
                        </IconButton>
                        <IconButton
                          onClick={() => setDeleteTaskTarget(task)}
                          aria-label={t("common.delete")}
                        >
                          <TrashIcon className="h-4 w-4" />
                        </IconButton>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        title={editingTask ? t("tasks.editModalTitle") : t("tasks.newModalTitle")}
      >
        <TaskForm
          people={activePeople}
          initial={editingTask ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => {
            setModalOpen(false);
            setEditingTask(null);
          }}
        />
      </Modal>

      <ConfirmDialog
        open={!!deleteTaskTarget}
        title={t("common.delete")}
        message={t("tasks.confirmDelete")}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        onConfirm={() => {
          if (deleteTaskTarget) deleteTask(deleteTaskTarget.id);
          setDeleteTaskTarget(null);
          showToast(t("toast.deleted"));
        }}
        onCancel={() => setDeleteTaskTarget(null)}
      />
    </div>
  );
}
