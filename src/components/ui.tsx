"use client";

import { useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type LabelHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDownIcon } from "./icons";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-sand-200 bg-white shadow-warm-sm ${className}`}>
      {children}
    </div>
  );
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-pine-700 text-white shadow-sm hover:bg-pine-800 active:bg-pine-900 focus-visible:outline-pine-700",
  secondary: "bg-white text-sand-700 border border-sand-300 hover:border-sand-400 hover:bg-sand-50 active:bg-sand-100 focus-visible:outline-sand-400",
  ghost: "bg-transparent text-sand-600 hover:bg-sand-100 active:bg-sand-200 focus-visible:outline-sand-300",
  danger: "bg-burgundy-600 text-white hover:bg-burgundy-700 active:bg-burgundy-800 focus-visible:outline-burgundy-600",
};

export function Button({
  variant = "primary",
  className = "",
  size = "md",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "sm" | "md" }) {
  const sizeClasses = size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-sm";
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-all duration-150 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 ${sizeClasses} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}

export function IconButton({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-sand-500 transition-colors hover:bg-sand-100 hover:text-sand-800 active:bg-sand-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sand-300 ${className}`}
      {...props}
    />
  );
}

export function Label({ className = "", ...props }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={`mb-1 block text-xs font-semibold uppercase tracking-wide text-sand-500 ${className}`} {...props} />;
}

const fieldBase =
  "w-full rounded-lg border border-sand-300 bg-white px-3 py-2 text-sm text-sand-900 placeholder:text-sand-400 transition-colors focus:border-pine-600 focus:outline-none focus:ring-2 focus:ring-pine-100 disabled:cursor-not-allowed disabled:bg-sand-50 disabled:text-sand-400";

export function Input({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${fieldBase} ${className}`} {...props} />;
}

export function Textarea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${fieldBase} ${className}`} {...props} />;
}

export function Select({ className = "", ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={`${fieldBase} appearance-none pr-8 ${className}`} {...props} />
      <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-sand-400" />
    </div>
  );
}

export type BadgeTone = "neutral" | "pine" | "gold" | "burgundy";

const BADGE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-sand-100 text-sand-700",
  pine: "bg-pine-100 text-pine-800",
  gold: "bg-gold-200 text-gold-900",
  burgundy: "bg-burgundy-100 text-burgundy-800",
};

export function Badge({ tone = "neutral", children, className = "" }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[tone]} ${className}`}>
      {children}
    </span>
  );
}

export function EmptyState({ title, description, action, icon }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-sand-300 bg-sand-50/60 px-6 py-14 text-center">
      {icon ? <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-pine-600 shadow-warm-sm">{icon}</div> : null}
      <p className="font-display text-lg font-semibold text-sand-800">{title}</p>
      {description ? <p className="max-w-sm text-sm text-sand-500">{description}</p> : null}
      {action}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-end justify-center bg-pine-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="animate-dialog-in w-full max-h-[92vh] overflow-y-auto rounded-t-2xl bg-white p-5 shadow-warm-md sm:max-w-lg sm:rounded-2xl sm:p-6"
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-sand-900">{title}</h2>
          <IconButton onClick={onClose} aria-label="Zamknij">
            <CloseIcon />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div
      className="animate-overlay-in fixed inset-0 z-50 flex items-center justify-center bg-pine-950/40 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div
        className="animate-dialog-in w-full max-w-sm rounded-2xl bg-white p-5 shadow-warm-md"
        role="alertdialog"
        aria-modal="true"
      >
        <h2 className="font-display text-lg font-semibold text-sand-900">{title}</h2>
        <p className="mt-1.5 text-sm text-sand-500">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button type="button" variant={danger ? "danger" : "primary"} onClick={onConfirm} autoFocus>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5">
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function ProgressBar({ value, tone = "pine" }: { value: number; tone?: "pine" | "burgundy" | "gold" }) {
  const toneClass = tone === "burgundy" ? "bg-burgundy-600" : tone === "gold" ? "bg-gold-500" : "bg-pine-600";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-sand-100">
      <div className={`h-full rounded-full transition-[width] duration-500 ${toneClass}`} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

const AVATAR_PALETTE = ["bg-pine-700", "bg-gold-700", "bg-burgundy-600", "bg-pine-500", "bg-sand-700", "bg-pine-900"];

export function colorForName(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}

export function Avatar({ name, className = "" }: { name: string; className?: string }) {
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  return (
    <div
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-semibold text-white ${colorForName(name)} ${className}`}
    >
      {initial}
    </div>
  );
}

export function PageLoader({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-24 text-sm text-sand-400">
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-pine-200 border-t-pine-600" />
      {label ? <span>{label}</span> : null}
    </div>
  );
}

export function StatTile({
  icon,
  label,
  value,
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: ReactNode;
  hint?: string;
}) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pine-50 text-pine-700">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-sand-400">{label}</p>
        <p className="truncate font-display text-xl font-semibold text-sand-900">{value}</p>
        {hint ? <p className="mt-0.5 text-xs text-sand-400">{hint}</p> : null}
      </div>
    </Card>
  );
}
