"use client";

import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import { choiceMarkLabel } from "@/lib/choiceMarks";
import { BaseWidgetProps } from "./types";
import { z } from "zod";
import { ClozeWidgetDataSchema } from "@/lib/schema";
import { shuffled } from "@/lib/shuffle";

type ClozeData = z.infer<typeof ClozeWidgetDataSchema>;

export default function ClozeWidget({
  data,
  onSubmitAnswer,
  isAnswered,
  revealAnswer = false,
}: BaseWidgetProps<ClozeData>) {
  const [selectedWord, setSelectedWord] = useState<string | null>(null);
  // A new order each time the question is shown, so the answer is not always first
  const [options] = useState(() => shuffled(data.options));
  const isRight = (word: string) => word.trim().toLowerCase() === data.correctAnswer.trim().toLowerCase();

  const handleSubmit = () => {
    if (!selectedWord || isAnswered) return;

    const isCorrect = isRight(selectedWord);

    onSubmitAnswer({
      isCorrect,
      explanation: data.explanation,
      bonusFact: data.bonusFact,
    });
  };

  return (
    <div className="space-y-5">
      {/* Prompt Instruction */}
      <div className="flex items-start gap-2">
        <HelpCircle className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" />
        <p className="text-sm font-semibold text-slate-700">
          {data.prompt}
        </p>
      </div>

      {/* Sentence Template with Interactive Blank Slot */}
      <div className="p-4 sm:p-5 bg-surface-read rounded-2xl text-base sm:text-lg font-medium text-slate-800 leading-relaxed">
        {data.template.split("{blank}").map((chunk, idx, arr) => (
          <React.Fragment key={idx}>
            <span>{chunk}</span>
            {idx < arr.length - 1 && (
              <span
                className={`inline-block px-3 py-1 mx-1.5 rounded-lg font-bold border-2 transition-all ${
                  selectedWord
                    ? "border-brand-500 bg-brand-50 text-brand-900 shadow-2xs"
                    : "border-dashed border-slate-400 bg-white text-slate-600"
                }`}
              >
                {selectedWord || "_______"}
              </span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* From the second miss, say the right word in full (icon and words, not colour alone) */}
      {revealAnswer && (
        <p className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-emerald-600 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0" />
          <span>
            The right answer: <strong>{data.correctAnswer}</strong>
          </span>
        </p>
      )}

      {/* Tapable Word Option Bank (min-h-tap >= 44px) */}
      <div className="space-y-2 pt-1">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Select the missing term:
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {options.map((opt) => {
            const isSelected = selectedWord === opt;
            // After Check, the chosen word is marked right or wrong (icon and words, as on choice screens)
            const mark = isAnswered && isSelected ? (isRight(opt) ? "right-pick" : "wrong-pick") : null;
            return (
              <button
                key={opt}
                type="button"
                disabled={isAnswered}
                onClick={() => setSelectedWord(opt)}
                className={`min-h-tap p-3 rounded-xl border-2 text-sm font-bold transition flex flex-col items-center justify-center gap-1 text-center select-none active:scale-98 ${
                  mark === "right-pick"
                    ? "bg-emerald-50 text-slate-900 border-emerald-600 shadow-pop-sm"
                    : mark === "wrong-pick"
                    ? "bg-amber-50 text-slate-900 border-amber-600 shadow-pop-sm"
                    : isSelected
                    ? "bg-brand-400 text-slate-900 border-slate-900 shadow-pop-sm"
                    : "bg-white text-slate-800 border-slate-900 shadow-pop-sm hover:bg-brand-50"
                } ${isAnswered ? `cursor-not-allowed ${mark ? "" : "opacity-60"}` : "cursor-pointer"}`}
              >
                <span>{opt}</span>
                {mark && (
                  <span
                    className={`flex items-center gap-1.5 text-xs font-bold ${
                      mark === "wrong-pick" ? "text-amber-800" : "text-emerald-800"
                    }`}
                  >
                    {mark === "right-pick" ? (
                      <CheckCircle2 aria-hidden="true" className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertTriangle aria-hidden="true" className="w-4 h-4 shrink-0" />
                    )}
                    <span>{choiceMarkLabel(mark, false)}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Submit / Check Answer Button */}
      {!isAnswered && (
        <div className="pt-2">
          <button
            type="button"
            disabled={!selectedWord}
            onClick={handleSubmit}
            className={`w-full min-h-tap px-4 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition ${
              selectedWord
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
