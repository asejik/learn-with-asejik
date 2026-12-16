"use client";

import Link from "next/link";
import { X, Lightbulb, ArrowLeft, ListOrdered } from "lucide-react";

interface PlayerNavBarProps {
  totalScreens: number;
  currentIndex: number;
  aiTutorLabel: "Recap" | "Explain" | "Review";
  onOpenAITutor: () => void;
  /** Show the previous screen; omitted on the first screen */
  onBack?: () => void;
  /** Opens the course overview and list of lessons */
  onOpenLessons: () => void;
  courseSlug: string;
}

export function PlayerNavBar({
  totalScreens,
  currentIndex,
  aiTutorLabel,
  onOpenAITutor,
  onBack,
  onOpenLessons,
}: PlayerNavBarProps) {
  return (
    <nav
      className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 py-2.5 flex items-center justify-between gap-3 max-w-4xl w-full mx-auto"
      aria-label="Lesson Progress and Tools"
    >
      {/* Back to Catalog / Exit Button */}
      <Link
        href="/"
        className="min-h-tap min-w-tap flex items-center justify-center text-slate-500 hover:text-slate-900 transition rounded-xl hover:bg-slate-100"
        aria-label="Return to Course Catalog"
      >
        <X className="w-5 h-5" />
      </Link>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="min-h-tap min-w-tap -ml-2 flex items-center justify-center text-slate-500 hover:text-slate-900 transition rounded-xl hover:bg-slate-100"
          aria-label="Go back to the previous screen"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      {/* Segmented Progress Rail */}
      <div className="flex-1 flex items-center gap-1.5 px-1" role="progressbar" aria-label="Lesson progress" aria-valuenow={currentIndex + 1} aria-valuemin={1} aria-valuemax={totalScreens}>
        {/* Phones: one bar, as separate steps get too thin to read beside the buttons */}
        <div className="sm:hidden flex-1 h-1.5 rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-brand-400 ring-1 ring-slate-900 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / Math.max(totalScreens, 1)) * 100}%` }}
          />
        </div>
        {Array.from({ length: totalScreens }).map((_, idx) => {
          const isCompleted = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div
              key={idx}
              className={`hidden sm:block flex-1 h-1.5 rounded-full transition-all duration-300 ${
                isCompleted
                  ? "bg-brand-400 ring-1 ring-slate-900"
                  : isCurrent
                  ? "bg-brand-400 ring-2 ring-slate-900"
                  : "bg-slate-200"
              }`}
            />
          );
        })}
      </div>

      {/* Screen Readout & AI Tutor Trigger */}
      <div className="flex items-center gap-2">
        {/* Shown from 360px: on narrower phones it would push the bar off the row */}
        <span className="text-xs font-mono font-bold text-slate-600 hidden min-[360px]:inline">
          {currentIndex + 1}/{totalScreens}
        </span>

        <button
            type="button"
            onClick={onOpenLessons}
            className="min-h-tap min-w-tap flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
            aria-label="Open the list of lessons"
          >
            <ListOrdered className="w-5 h-5" />
          </button>

        {/* Dynamic Contextual AI Tutor Button */}
        <button
          type="button"
          onClick={onOpenAITutor}
          className="min-h-tap px-3 py-1.5 rounded-xl bg-white border-2 border-slate-900 text-slate-900 hover:bg-brand-50 text-xs font-bold transition flex items-center gap-1.5 shadow-pop-sm"
          aria-label={`Open AI Tutor ${aiTutorLabel}`}
        >
          <Lightbulb className="w-3.5 h-3.5 text-brand-600" />
          <span>{aiTutorLabel}</span>
        </button>
      </div>
    </nav>
  );
}
