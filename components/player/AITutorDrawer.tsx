"use client";

import { BookOpen, Lightbulb, CheckCircle2, AlertTriangle } from "lucide-react";
import { SlideOverDrawer } from "./SlideOverDrawer";

const MAIN_NOTE = {
  recap: { Icon: BookOpen, title: "Concept Recap" },
  explain: { Icon: Lightbulb, title: "Coach Explanation" },
  review: { Icon: CheckCircle2, title: "Milestone Review" },
};

interface AITutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  aiTutor?: {
    recap?: string;
    explain?: string;
    review?: string;
    example?: string;
    walkThrough?: { title: string; steps: string[] };
    watchOut?: string;
    tryThis?: string;
  };
  activeContext: "recap" | "explain" | "review";
  lessonTitle: string;
}

export function AITutorDrawer({
  isOpen,
  onClose,
  aiTutor,
  activeContext,
  lessonTitle,
}: AITutorDrawerProps) {
  if (!isOpen) return null;

  const hasRecap = Boolean(aiTutor?.recap);
  const hasExplain = Boolean(aiTutor?.explain);
  const hasReview = Boolean(aiTutor?.review);
  const { Icon: MainIcon, title: mainTitle } = MAIN_NOTE[activeContext];
  const mainText = aiTutor?.[activeContext];

  return (
    <SlideOverDrawer
      isOpen={isOpen}
      onClose={onClose}
      titleId="ai-tutor-title"
      closeLabel="Close AI Tutor Drawer"
      footerLabel="Got it, back to lesson"
      bodyClassName="space-y-5"
      header={
        <>
          <div className="w-8 h-8 rounded-lg bg-brand-100 text-brand-700 flex items-center justify-center">
            <Lightbulb className="w-4 h-4 text-brand-600" />
          </div>
          <div>
            <h2 id="ai-tutor-title" className="text-sm font-bold text-slate-900">
              AI Tutor Guidance
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              Hints written for this screen
            </span>
          </div>
        </>
      }
    >
      <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
        Lesson: {lessonTitle}
      </div>

      {/* The screen's main note: one blue "explain" card, whichever kind it is (DESIGN.md 5.1) */}
      {mainText && (
        <div className="p-4 bg-sky-50 rounded-2xl border border-sky-200 space-y-2">
          <div className="flex items-center gap-1.5 text-slate-900 font-bold text-xs uppercase tracking-wide">
            <MainIcon className="w-4 h-4 text-sky-700" aria-hidden="true" />
            <span>{mainTitle}</span>
          </div>
          <p className="text-sm text-slate-800 leading-relaxed">{mainText}</p>
        </div>
      )}

      {/* Extra depth: a worked example, a common mistake, and one thing to try */}
      {aiTutor?.example && (
        <section className="space-y-1.5" aria-labelledby="tutor-example">
          <h3 id="tutor-example" className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Example
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">{aiTutor.example}</p>
        </section>
      )}
      {aiTutor?.walkThrough && (
        <section
          className="space-y-2 p-4 bg-white rounded-2xl border border-slate-200"
          aria-labelledby="tutor-walk-through"
        >
          <h3 id="tutor-walk-through" className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Walk through it
          </h3>
          <p className="text-sm font-semibold text-slate-900">{aiTutor.walkThrough.title}</p>
          <ol className="space-y-2.5 list-decimal pl-5 marker:font-bold marker:text-brand-700">
            {aiTutor.walkThrough.steps.map((step) => (
              <li key={step} className="text-sm text-slate-800 leading-relaxed pl-1">
                {step}
              </li>
            ))}
          </ol>
        </section>
      )}
      {aiTutor?.watchOut && (
        <section className="space-y-1.5" aria-labelledby="tutor-watch-out">
          <h3 id="tutor-watch-out" className="text-xs font-bold uppercase tracking-wide text-slate-700 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
            Watch out
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">{aiTutor.watchOut}</p>
        </section>
      )}
      {aiTutor?.tryThis && (
        <section className="space-y-1.5" aria-labelledby="tutor-try-this">
          <h3 id="tutor-try-this" className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Try this
          </h3>
          <p className="text-sm text-slate-800 leading-relaxed">{aiTutor.tryThis}</p>
        </section>
      )}

      {/* General Guidance notes if no specific hint */}
      {!hasRecap && !hasExplain && !hasReview && !aiTutor?.example && !aiTutor?.walkThrough && !aiTutor?.watchOut && !aiTutor?.tryThis && (
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-sm text-slate-600 leading-relaxed space-y-2">
          <p className="font-semibold text-slate-800">
            There is no extra hint for this screen.
          </p>
          <p>
            Read the screen again slowly. If you answer a question wrong, it comes back later so you can try it again.
          </p>
        </div>
      )}
    </SlideOverDrawer>
  );
}
