"use client";

import { useRef, useState } from "react";
import { Check, Link2, AlertCircle } from "lucide-react";
import { BaseWidgetProps } from "./types";
import { z } from "zod";
import { MatchPairsWidgetDataSchema } from "@/lib/schema";
import { shuffledApart } from "@/lib/shuffle";

type MatchPairsData = z.infer<typeof MatchPairsWidgetDataSchema>;

export default function MatchPairsWidget({
  data,
  onSubmitAnswer,
  isAnswered,
}: BaseWidgetProps<MatchPairsData>) {
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [selectedRightId, setSelectedRightId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [isMismatch, setIsMismatch] = useState<boolean>(false);
  // Read out by screen readers; always on the page so changes are announced, cleared on each pick so a repeat is too
  const [announcement, setAnnouncement] = useState("");
  const leftButtons = useRef(new Map<string, HTMLButtonElement>());

  // A new right-column order each time the screen is shown, with no item straight across from its pair
  const [shuffledRightItems] = useState(() => shuffledApart(data.pairs));

  const handleSelectLeft = (id: string) => {
    if (isAnswered || matchedPairIds.includes(id)) return;
    setIsMismatch(false);
    setAnnouncement("");
    setSelectedLeftId(id);

    // If a right item was already selected, check match
    if (selectedRightId) {
      evaluateMatch(id, selectedRightId);
    }
  };

  const handleSelectRight = (id: string) => {
    if (isAnswered || matchedPairIds.includes(id)) return;
    setIsMismatch(false);
    setAnnouncement("");
    setSelectedRightId(id);

    // If a left item was already selected, check match
    if (selectedLeftId) {
      evaluateMatch(selectedLeftId, id);
    }
  };

  const evaluateMatch = (leftId: string, rightId: string) => {
    if (leftId === rightId) {
      // Match succeeded!
      const updated = [...matchedPairIds, leftId];
      setMatchedPairIds(updated);
      setSelectedLeftId(null);
      setSelectedRightId(null);
      const pair = data.pairs.find((p) => p.id === leftId);
      setAnnouncement(`Matched: ${pair?.left} with ${pair?.right}. ${updated.length} of ${data.pairs.length} paired.`);
      // The matched buttons are now disabled, so focus would be lost: move it to the next item to pair
      leftButtons.current.get(data.pairs.find((p) => !updated.includes(p.id))?.id ?? "")?.focus();

      // Check if all pairs are matched
      if (updated.length === data.pairs.length) {
        onSubmitAnswer({
          isCorrect: true,
          explanation: data.explanation,
          bonusFact: data.bonusFact,
        });
      }
    } else {
      // Mismatch: clear the picks now so a tap during the warning starts a fresh pair
      setIsMismatch(true);
      setAnnouncement("Not a match. Try another pair.");
      setSelectedLeftId(null);
      setSelectedRightId(null);
      setTimeout(() => setIsMismatch(false), 700);
    }
  };

  const totalPairs = data.pairs.length;
  const isComplete = matchedPairIds.length === totalPairs;

  return (
    <div className="space-y-5">
      {/* Header & Instruction */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-brand-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Match the pairs
            </span>
          </div>
          <span
            className={`text-xs font-extrabold px-2.5 py-1 rounded-full transition-colors ${
              isComplete
                ? "bg-emerald-100 text-emerald-800"
                : "bg-slate-100 text-slate-700"
            }`}
          >
            {matchedPairIds.length} of {totalPairs} Paired
          </span>
        </div>
        <p className="text-sm font-semibold text-slate-700">
          {data.instruction}
        </p>
      </div>

      <p role="status" className="sr-only">
        {announcement}
      </p>

      {/* Mismatch Alert Banner */}
      {isMismatch && (
        <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm font-bold flex items-center gap-2 animate-shake">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Not quite a match. Try pairing another combination.</span>
        </div>
      )}

      {/* Two Column Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {/* Left Column */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block px-1">
            1. Pick an item
          </span>
          <div className="space-y-2">
            {data.pairs.map((pair) => {
              const isMatched = matchedPairIds.includes(pair.id);
              const isSelected = selectedLeftId === pair.id;

              return (
                <button
                  key={pair.id}
                  ref={(el) => {
                    if (el) leftButtons.current.set(pair.id, el);
                    else leftButtons.current.delete(pair.id);
                  }}
                  type="button"
                  disabled={isMatched || isAnswered}
                  aria-pressed={isMatched ? undefined : isSelected}
                  onClick={() => handleSelectLeft(pair.id)}
                  className={`w-full min-h-tap p-3 sm:p-3.5 rounded-full border-2 text-left text-sm font-bold transition flex items-center justify-between gap-2 active:scale-98 ${
                    isMatched
                      ? "bg-emerald-50 text-emerald-900 border-emerald-300 opacity-90 cursor-default"
                      : isSelected
                      ? isMismatch
                        ? "bg-amber-50 text-amber-900 border-amber-500 ring-2 ring-amber-300"
                        : "bg-brand-400 text-slate-900 border-slate-900 shadow-pop-sm"
                      : "bg-white text-slate-800 border-slate-900 shadow-pop-sm hover:bg-brand-50"
                  }`}
                >
                  <span className="leading-snug flex-1">
                    {pair.left}
                    {isMatched && <span className="sr-only">, matched</span>}
                  </span>
                  {isMatched && (
                    <Check aria-hidden="true" className="w-4 h-4 text-emerald-700 stroke-[3] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-600 block px-1">
            2. Pick its match
          </span>
          <div className="space-y-2">
            {shuffledRightItems.map((pair) => {
              const isMatched = matchedPairIds.includes(pair.id);
              const isSelected = selectedRightId === pair.id;

              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={isMatched || isAnswered}
                  aria-pressed={isMatched ? undefined : isSelected}
                  onClick={() => handleSelectRight(pair.id)}
                  className={`w-full min-h-tap p-3 sm:p-3.5 rounded-xl border-2 border-dashed text-left text-sm font-semibold transition flex items-center justify-between gap-2 active:scale-98 ${
                    isMatched
                      ? "bg-emerald-50 text-emerald-900 border-emerald-300 opacity-90 cursor-default"
                      : isSelected
                      ? isMismatch
                        ? "bg-amber-50 text-amber-900 border-amber-500 ring-2 ring-amber-300"
                        : "bg-brand-400 text-slate-900 border-slate-900 shadow-pop-sm"
                      : "bg-slate-100 text-slate-800 border-slate-400 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <span className="leading-snug flex-1">
                    {pair.right}
                    {isMatched && <span className="sr-only">, matched</span>}
                  </span>
                  {isMatched && (
                    <Check aria-hidden="true" className="w-4 h-4 text-emerald-700 stroke-[3] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Completion Pill */}
      {isComplete && (
        <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-center text-sm font-bold text-emerald-900 flex items-center justify-center gap-2">
          <Check className="w-4 h-4 text-emerald-700 stroke-[3]" />
          <span>All matched. Tap Continue.</span>
        </div>
      )}
    </div>
  );
}
