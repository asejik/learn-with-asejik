"use client";

import { useState } from "react";
import { Check, CheckCircle2, HelpCircle } from "lucide-react";
import { BaseWidgetProps } from "./types";
import { z } from "zod";
import { ChoiceWidgetDataSchema } from "@/lib/schema";

type ChoiceData = z.infer<typeof ChoiceWidgetDataSchema>;

export default function ChoiceWidget({
  data,
  onSubmitAnswer,
  isAnswered,
}: BaseWidgetProps<ChoiceData>) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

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
        {data.options.map((opt) => {
          const isSelected = selectedIds.includes(opt.id);

          return (
            <button
              key={opt.id}
              type="button"
              disabled={isAnswered}
              onClick={() => handleToggle(opt.id)}
              className={`w-full min-h-tap p-4 rounded-2xl border-2 text-left text-sm font-semibold transition flex items-center justify-between gap-3 active:scale-99 ${
                isSelected
                  ? "bg-brand-100 border-slate-900 text-slate-900 shadow-pop"
                  : "bg-white border-slate-900 text-slate-800 shadow-pop-sm hover:bg-brand-50"
              } ${isAnswered ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
            >
              <span className="leading-relaxed flex-1">{opt.text}</span>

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
            <span>Check Answer</span>
          </button>
        </div>
      )}
    </div>
  );
}
