"use client";

import React, { useState, useRef } from "react";
import { Check, X, Layers, HelpCircle, CheckCircle2, AlertTriangle } from "lucide-react";
import { BaseWidgetProps, CardFeedbackHandler } from "./types";
import { z } from "zod";
import { SwipeDeckWidgetDataSchema } from "@/lib/schema";

type SwipeDeckData = z.infer<typeof SwipeDeckWidgetDataSchema>;

interface CardResult {
  cardId: string;
  statement: string;
  userAnswer: boolean;
  isCorrect: boolean;
  explanation: string;
  bonusFact: string;
}

export default function SwipeDeckWidget({
  data,
  onSubmitAnswer,
  onCardFeedback,
  isAnswered,
}: BaseWidgetProps<SwipeDeckData> & { onCardFeedback: CardFeedbackHandler }) {
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [answers, setAnswers] = useState<CardResult[]>([]);
  // The card just answered, kept on show while its feedback is open
  const [lastResult, setLastResult] = useState<CardResult | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  // Set once a drag has moved 10px: a mostly-vertical drag is the page scrolling, never an answer
  const dragAxis = useRef<"x" | "y" | null>(null);

  const totalCards = data.cards.length;
  const currentCard = data.cards[currentCardIndex];
  // How many unanswered cards to show peeking out behind the active one
  const cardsBehind = Math.min(2, Math.max(0, totalCards - currentCardIndex - 1));

  // Moves on from a card's feedback: the next card, or the results
  const advance = (all: CardResult[]) => {
    setLastResult(null);
    setDragOffset(0);
    if (currentCardIndex + 1 < totalCards) {
      setCurrentCardIndex((prev) => prev + 1);
      return;
    }
    // Last card done: show every card's result and finish the screen
    setCurrentCardIndex(totalCards);
    const right = all.filter((a) => a.isCorrect).length;
    onSubmitAnswer({
      isCorrect: right === totalCards,
      explanation: "Each card and its explanation is listed on this screen, so you can read them again.",
      summary: { right, total: totalCards },
    });
  };

  const handleAnswer = (choice: boolean) => {
    if (isAnswered || !currentCard) return;

    const result: CardResult = {
      cardId: currentCard.id,
      statement: currentCard.statement,
      userAnswer: choice,
      isCorrect: choice === currentCard.isTrue,
      explanation: currentCard.explanation,
      bonusFact: currentCard.bonusFact,
    };
    const all = [...answers, result];
    setAnswers(all);
    setLastResult(result);

    onCardFeedback({
      isCorrect: result.isCorrect,
      explanation: result.explanation,
      bonusFact: result.bonusFact,
      continueLabel: currentCardIndex + 1 < totalCards ? "Next card" : "See results",
      onContinue: () => advance(all),
    });
  };

  // Touch Swipe Handlers (for mobile phone ergonomics)
  const onTouchStart = (e: React.TouchEvent) => {
    if (isAnswered) return;
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    dragAxis.current = null;
    setIsDragging(true);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging || touchStart.current === null) return;
    const dx = e.touches[0].clientX - touchStart.current.x;
    const dy = e.touches[0].clientY - touchStart.current.y;
    if (dragAxis.current === null) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      dragAxis.current = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }
    if (dragAxis.current === "x") setDragOffset(dx);
  };

  const onTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);

    // If dragged right past 60px -> True
    if (dragOffset > 60) {
      handleAnswer(true);
    }
    // If dragged left past -60px -> False
    else if (dragOffset < -60) {
      handleAnswer(false);
    } else {
      setDragOffset(0);
    }
    touchStart.current = null;
    dragAxis.current = null;
  };

  return (
    <div className="space-y-5 select-none">
      {/* Header & Instruction */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-brand-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Swipe through
            </span>
          </div>
          <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            Card {Math.min(currentCardIndex + 1, totalCards)} of {totalCards}
          </span>
        </div>
        <p className="text-sm font-semibold text-slate-700">
          {data.instruction}
        </p>
      </div>

      {/* Progress Mini Bar */}
      <div className="flex gap-1.5 h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        {data.cards.map((_, idx) => (
          <div
            key={idx}
            className={`flex-1 transition-colors duration-200 ${
              idx < currentCardIndex
                ? "bg-brand-600"
                : idx === currentCardIndex
                ? "bg-brand-300 animate-pulse"
                : "bg-slate-200"
            }`}
          />
        ))}
      </div>

      {/* Active Card Deck Canvas */}
      {currentCard ? (
        <div className="py-2">
          {/* Card stack: up to two remaining cards peek out below the active
              one, so the deck reads as a pile of cards */}
          <div className={`relative ${cardsBehind > 0 ? "pb-5" : ""}`}>
          {Array.from({ length: cardsBehind }, (_, i) => cardsBehind - i).map((depth) => (
            <div
              key={currentCardIndex + depth}
              aria-hidden="true"
              style={{
                transform: `translateY(${depth * 10}px) scale(${1 - depth * 0.05}) rotate(${
                  depth === 1 ? -1.5 : 2
                }deg)`,
                zIndex: 10 - depth,
              }}
              className={`absolute inset-x-0 top-0 bottom-5 rounded-2xl border-2 border-slate-300 shadow-sm origin-bottom transition-transform duration-200 motion-reduce:transition-none ${
                depth === 1 ? "bg-slate-50" : "bg-slate-100"
              }`}
            />
          ))}

          {/* Foreground Active Card */}
          <div
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            style={{
              transform: `translateX(${dragOffset}px) rotate(${dragOffset * 0.05}deg)`,
              transition: isDragging ? "none" : "transform 0.25s ease-out",
              zIndex: 20,
            }}
            className={`relative touch-pan-y p-6 sm:p-8 bg-surface-read rounded-2xl border-2 transition-shadow shadow-md flex flex-col justify-between min-h-[190px] sm:min-h-[210px] ${
              lastResult
                ? lastResult.isCorrect
                  ? "border-emerald-500 ring-2 ring-emerald-200"
                  : "border-amber-500 ring-2 ring-amber-200"
                : dragOffset > 30
                ? "border-emerald-500 ring-2 ring-emerald-200"
                : dragOffset < -30
                ? "border-amber-500 ring-2 ring-amber-200"
                : "border-slate-300"
            }`}
          >
            {/* Swipe Direction Hint Badges */}
            {dragOffset > 30 && (
              <span className="absolute top-3 right-3 text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                TRUE
              </span>
            )}
            {dragOffset < -30 && (
              <span className="absolute top-3 left-3 text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                FALSE
              </span>
            )}

            {/* Statement Text */}
            <div className="space-y-2 mt-2">
              <div className="flex items-center gap-1.5 text-slate-600">
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="text-xs font-bold uppercase tracking-wider">
                  Statement
                </span>
              </div>
              <p className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                &ldquo;{currentCard.statement}&rdquo;
              </p>
            </div>

            {lastResult ? (
              <p
                className={`mt-4 inline-flex items-center justify-center gap-1.5 text-sm font-extrabold ${
                  lastResult.isCorrect ? "text-emerald-800" : "text-amber-800"
                }`}
              >
                {lastResult.isCorrect ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                )}
                {lastResult.isCorrect ? "Spot on" : "Not quite"}
              </p>
            ) : (
              <p className="hidden [@media(pointer:coarse)]:block text-xs text-slate-600 text-center font-medium mt-4">
                Swipe right for True • Swipe left for False
              </p>
            )}
          </div>
          </div>

          {/* Explicit Large Tap Buttons (Thumb Ergonomics >= 44x44px) */}
          {!isAnswered && (
            <div className="grid grid-cols-2 gap-3 pt-4">
              <button
                type="button"
                onClick={() => handleAnswer(false)}
                className="min-h-tap px-4 py-3.5 rounded-xl border-2 border-slate-900 bg-white hover:bg-brand-50 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-pop-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <X aria-hidden="true" className="w-4 h-4 stroke-[3]" />
                <span>False / No</span>
              </button>

              <button
                type="button"
                onClick={() => handleAnswer(true)}
                className="min-h-tap px-4 py-3.5 rounded-xl border-2 border-slate-900 bg-white hover:bg-brand-50 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 transition cursor-pointer shadow-pop-sm active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
              >
                <Check aria-hidden="true" className="w-4 h-4 stroke-[3]" />
                <span>True / Yes</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-bold text-slate-800">Your results, card by card</p>
          <ol className="space-y-3">
            {answers.map((a) => (
              <li
                key={a.cardId}
                className={`rounded-xl border p-3.5 space-y-1.5 ${
                  a.isCorrect ? "bg-emerald-50 border-emerald-300" : "bg-amber-50 border-amber-300"
                }`}
              >
                <p
                  className={`inline-flex items-center gap-1.5 text-sm font-extrabold ${
                    a.isCorrect ? "text-emerald-800" : "text-amber-800"
                  }`}
                >
                  {a.isCorrect ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
                  )}
                  {a.isCorrect ? "Spot on" : "Not quite"}
                </p>
                <p className="text-sm font-semibold text-slate-900 leading-snug">
                  &ldquo;{a.statement}&rdquo;
                </p>
                <p className="text-sm leading-relaxed text-slate-700">
                  You said {a.userAnswer ? "True" : "False"}.{" "}
                  {!a.isCorrect && `The answer is ${a.userAnswer ? "False" : "True"}. `}
                  {a.explanation}
                </p>
                {a.isCorrect && (
                  <p className="text-sm leading-normal rounded-lg bg-emerald-100/70 border border-emerald-200 text-emerald-900 p-2">
                    <span className="font-bold">Bonus Insight: </span>
                    {a.bonusFact}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
