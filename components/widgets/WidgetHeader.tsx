import type { LucideIcon } from "lucide-react";

/** Uppercase label style for every widget label (DESIGN.md 3, Label / Meta) */
export const WIDGET_LABEL = "font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600";

/** The label row at the top of every question and teaching screen: icon, label, optional counter (DESIGN.md 3, Label / Meta) */
export default function WidgetHeader({
  icon: Icon,
  label,
  counter,
  counterDone = false,
}: {
  icon: LucideIcon;
  label: string;
  /** e.g. "2 of 4 matched" */
  counter?: string;
  /** Green counter once everything is done */
  counterDone?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2 min-w-0">
        <Icon className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
        <span className={WIDGET_LABEL}>{label}</span>
      </div>
      {counter && (
        <span
          className={`shrink-0 text-xs font-bold px-2.5 py-1 rounded-full transition-colors ${
            counterDone ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
          }`}
        >
          {counter}
        </span>
      )}
    </div>
  );
}
