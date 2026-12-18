"use client";

import { useId, useState } from "react";
import { AlertTriangle, Lock } from "lucide-react";
import { WIDGET_LABEL } from "./WidgetHeader";
import { z } from "zod";
import { ReadingWidgetDataSchema } from "@/lib/schema";
import { checkEntry, computeResult, convertEntry, formatLength, rangeOf, sampleEntry, type Unit } from "@/lib/measurementCalc";

type Calculator = NonNullable<z.infer<typeof ReadingWidgetDataSchema>["calculator"]>;

const UNITS: { unit: Unit; label: string }[] = [
  { unit: "cm", label: "cm" },
  { unit: "in", label: "inches" },
];

/** Measurements in, drafting numbers out (reading screens). What the learner
 *  types lives only in this component's state: never saved, never sent. */
export default function MeasurementCalculator({ calculator }: { calculator: Calculator }) {
  const id = useId();
  const [unit, setUnit] = useState<Unit>("cm");
  const [entries, setEntries] = useState<Record<string, string>>({});
  // An empty box only asks for a number once the learner has left it
  const [left, setLeft] = useState<Record<string, boolean>>({});

  const checks = Object.fromEntries(calculator.fields.map((f) => [f.id, checkEntry(entries[f.id] ?? "", f, unit)]));
  const cmByField = Object.fromEntries(
    Object.entries(checks).map(([fieldId, check]) => [fieldId, "cm" in check ? check.cm : undefined])
  );

  const switchUnit = (to: Unit) => {
    if (to === unit) return;
    setEntries((now) => Object.fromEntries(Object.entries(now).map(([k, v]) => [k, convertEntry(v, unit, to)])));
    setUnit(to);
  };

  const useSample = () => {
    setEntries(Object.fromEntries(calculator.fields.map((f) => [f.id, sampleEntry(f, unit)])));
  };

  return (
    <section aria-labelledby={`${id}-heading`} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
      <h2 id={`${id}-heading`} className={WIDGET_LABEL}>
        Your numbers
      </h2>

      <div className="flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Measure in" className="inline-flex rounded-xl border-2 border-slate-900 overflow-hidden">
          {UNITS.map((u) => (
            <button
              key={u.unit}
              type="button"
              aria-pressed={unit === u.unit}
              onClick={() => switchUnit(u.unit)}
              className={`min-h-tap min-w-tap px-4 text-sm font-bold transition ${
                unit === u.unit ? "bg-slate-900 text-white" : "bg-white text-slate-800 hover:bg-brand-50"
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={useSample}
          className="min-h-tap px-4 rounded-xl border-2 border-slate-900 bg-white text-sm font-bold text-slate-800 shadow-pop-sm transition hover:bg-brand-50 active:translate-x-0.5 active:translate-y-0.5"
        >
          Use {calculator.sampleName}&rsquo;s measurements
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {calculator.fields.map((f) => {
          const check = checks[f.id];
          const showProblem = "problem" in check && (check.problem !== "empty" || left[f.id]);
          const inputId = `${id}-${f.id}`;
          const range = rangeOf(f, unit);
          return (
            <div key={f.id} className="space-y-1 min-w-0">
              <label htmlFor={inputId} className="block text-sm font-bold text-slate-800">
                {f.label}{" "}
                <span className="font-normal text-slate-600">
                  ({range.from} to {range.to})
                </span>
              </label>
              <input
                id={inputId}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={entries[f.id] ?? ""}
                onChange={(e) => setEntries((now) => ({ ...now, [f.id]: e.target.value }))}
                onBlur={() => setLeft((now) => ({ ...now, [f.id]: true }))}
                aria-invalid={showProblem || undefined}
                aria-describedby={showProblem ? `${inputId}-problem` : undefined}
                className={`w-full min-h-tap px-3 rounded-xl border ${showProblem ? "border-amber-600" : "border-slate-300"} text-base font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white`}
              />
              {showProblem && (
                <p id={`${inputId}-problem`} className="flex items-start gap-2 text-sm leading-relaxed text-amber-800">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>{check.message}</span>
                </p>
              )}
            </div>
          );
        })}
      </div>

      <dl className="rounded-2xl bg-surface-read p-4 sm:p-5 space-y-3">
        {calculator.results.map((r, i) => {
          const cm = computeResult(r, cmByField);
          return (
            <div key={i} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <dt className="text-sm font-semibold text-slate-700 min-w-0">{r.label}</dt>
              <dd className={cm === null ? "text-sm text-slate-600" : "text-lg font-bold text-slate-900"}>
                {cm === null ? "Enter the numbers above" : formatLength(cm, unit)}
              </dd>
            </div>
          );
        })}
      </dl>

      <p className="flex items-start gap-2 text-sm leading-relaxed text-slate-600">
        <Lock className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>Your numbers stay on this page. They are not saved or sent.</span>
      </p>
    </section>
  );
}
