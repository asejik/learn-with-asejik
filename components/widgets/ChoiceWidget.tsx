"use client";

import { useState } from "react";
import { AlertTriangle, Check, CheckCircle2, CircleDashed, HelpCircle } from "lucide-react";
import { BaseWidgetProps } from "./types";
import { z } from "zod";
import { ChoiceWidgetDataSchema } from "@/lib/schema";
import { choiceMarkLabel, describeMultiSelectResult, markChoice } from "@/lib/choiceMarks";
import { shuffled } from "@/lib/shuffle";

type ChoiceData = z.infer<typeof ChoiceWidgetDataSchema>;

export default function ChoiceWidget({
  data,
  onSubmitAnswer,
  isAnswered,
  revealAnswer = false,
}: BaseWidgetProps<ChoiceData>) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // A new order each time the question is shown, so the answer is not always in the same place
  const [options] = useState(() => shuffled(data.options));

  const handleToggle = (id: string) => {
    if (isAnswered) return;

    if (data.isMultiSelect) {
      setSelectedIds((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
    } else {
      setSelectedIds([id]);
    }
  };

  const handleSubmit = () => {
    if (selectedIds.length === 0 || isAnswered) return;

    let isCorrect = false;

    if (data.isMultiSelect) {
      isCorrect =
        data.correctOptionIds.length === selectedIds.length &&
        data.correctOptionIds.every((id) => selectedIds.includes(id));
    } else {
      isCorrect = selectedIds[0] === data.correctOptionIds[0];
    }

    onSubmitAnswer({
      isCorrect,
      explanation: data.explanation,
      bonusFact: data.bonusFact,
      // Say which picks were answers, so a wrong multi-select answer is not just "wrong"
      detail:
        data.isMultiSelect && !isCorrect
          ? describeMultiSelectResult(data.correctOptionIds, selectedIds)
          : undefined,
    });
  };

  return (
    <div className="space-y-5">
      {/* Question Header */}
      <div className="space-y-1">
        <div className="flex items-start gap-2">
          <HelpCircle className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
          <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
            {data.question}
          </h2>
        </div>
        {data.isMultiSelect && (
          <p className="text-sm text-brand-700 font-semibold pl-6">
            Select all options that apply:
          </p>
        )}
      </div>

      {/* Choice Options List */}
      <div className="space-y-2.5">
        {options.map((opt) => {
          const isSelected = selectedIds.includes(opt.id);
          // After Check, each pick says whether it was an answer (icon and words, not colour alone)
          const mark = isAnswered ? markChoice(opt.id, data.correctOptionIds, selectedIds, revealAnswer) : null;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isAnswered}
              aria-pressed={isSelected}
              onClick={() => handleToggle(opt.id)}
              className={`w-full min-h-tap p-4 rounded-2xl border-2 text-left text-sm font-semibold transition flex items-center justify-between gap-3 active:scale-99 ${
                mark === "right-pick"
                  ? "bg-emerald-50 border-emerald-600 text-slate-900 shadow-pop-sm"
                  : mark === "wrong-pick"
                  ? "bg-amber-50 border-amber-600 text-slate-900 shadow-pop-sm"
                  : mark === "missed"
                  ? "bg-emerald-50 border-dashed border-emerald-600 text-slate-900 shadow-pop-sm"
                  : isSelected
                  ? "bg-brand-100 border-slate-900 text-slate-900 shadow-pop"
                  : "bg-white border-slate-900 text-slate-800 shadow-pop-sm hover:bg-brand-50"
              } ${isAnswered ? `cursor-not-allowed ${mark ? "" : "opacity-60"}` : "cursor-pointer"}`}
            >
              <span className="flex-1 min-w-0 space-y-1.5">
                {/* Hidden from screen readers: the option's words name it. Build-checked as safe markup (lib/svgSafety.ts) */}
                {opt.svg && (
                  <span
                    aria-hidden="true"
                    className="block max-w-xs p-2 bg-white rounded-xl border border-slate-200 [&>svg]:block [&>svg]:w-full [&>svg]:h-auto"
                    dangerouslySetInnerHTML={{ __html: opt.svg }}
                  />
                )}
                <span className="block leading-relaxed">{opt.text}</span>
                {mark && (
                  <span
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      mark === "wrong-pick" ? "text-amber-800" : "text-emerald-800"
                    }`}
                  >
                    {mark === "right-pick" ? (
                      <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0" />
                    ) : mark === "missed" ? (
                      <CircleDashed aria-hidden="true" className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle aria-hidden="true" className="w-4 h-4 shrink-0" />
                    )}
                    <span>{choiceMarkLabel(mark, data.isMultiSelect)}</span>
                  </span>
                )}
              </span>

              {/* Indicator (Checkbox or Radio) */}
              <span
                className={`w-5 h-5 flex items-center justify-center shrink-0 border transition ${
                  data.isMultiSelect
                    ? "rounded-md"
                    : "rounded-full"
                } ${
                  isSelected
                    ? "bg-brand-400 border-slate-900 text-slate-900 shadow-pop-sm"
                    : "border-slate-300 bg-white"
                }`}
              >
                {isSelected &&
                  (data.isMultiSelect ? (
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  ))}
              </span>
            </button>
          );
        })}
      </div>

      {/* Check Answer Button */}
      {!isAnswered && (
        <div className="pt-2">
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={handleSubmit}
            className={`w-full min-h-tap px-4 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${
              selectedIds.length > 0
                ? "bg-brand-400 hover:bg-brand-300 text-slate-900 cursor-pointer border-2 border-slate-900 shadow-pop active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm"
                : "bg-slate-200 text-slate-500 border-2 border-slate-300 cursor-not-allowed"
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Check answer</span>
          </button>
        </div>
      )}
    </div>
  );
}
