"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Compass, ListChecks, ListOrdered, Target, X } from "lucide-react";
import type { Course, Lesson } from "@/lib/schema";

/**
 * The cards that open and close a lesson (and a course): what you are about
 * to learn, what you just learned, and what to do next. They are not screens,
 * so they never touch the saved place or the retry queue.
 */

export interface RelatedCourse {
  slug: string;
  title: string;
  summary: string;
  firstLessonSlug: string;
}

const EYEBROW = "font-mono text-xs font-semibold uppercase tracking-[0.12em] text-brand-700";

function Frame({ children, onOpenLessons }: { children: ReactNode; onOpenLessons: () => void }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <nav className="max-w-2xl w-full mx-auto px-4 py-2.5 flex items-center justify-between">
        <Link
          href="/"
          className="min-h-tap min-w-tap -ml-3 flex items-center justify-center text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          aria-label="Return to Course Catalog"
        >
          <X className="w-5 h-5" />
        </Link>
        <button
          type="button"
          onClick={onOpenLessons}
          className="min-h-tap px-3 -mr-3 flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition"
          aria-label="Open the list of lessons"
        >
          <ListOrdered className="w-5 h-5" aria-hidden="true" />
          <span>Lessons</span>
        </button>
      </nav>
      <main id="main-content" tabIndex={-1} className="outline-none flex-1 max-w-2xl w-full mx-auto px-4 pb-10 pt-2 space-y-6">{children}</main>
    </div>
  );
}

function Bullets({ items, icon }: { items: string[]; icon: ReactNode }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-3 text-[15px] sm:text-base leading-relaxed text-slate-700">
          <span className="mt-1 shrink-0 text-brand-600" aria-hidden="true">
            {icon}
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function PrimaryButton({
  onClick,
  children,
  disabled = false,
}: {
  onClick: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full min-h-tap px-6 py-3.5 rounded-xl bg-brand-400 hover:bg-brand-300 text-slate-900 font-bold text-sm transition flex items-center justify-center gap-2 border-2 border-slate-900 shadow-pop active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-sm disabled:cursor-wait disabled:bg-slate-200 disabled:text-slate-600 disabled:border-slate-400 disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0"
    >
      {children}
      {!disabled && <ArrowRight className="w-4 h-4" />}
    </button>
  );
}

/** What the course is and how it teaches. Also shown in the Lessons list, so it can be reopened */
export function CourseOverview({ course }: { course: Course }) {
  return (
    <>
      <p className="text-[15px] sm:text-base leading-relaxed text-slate-700">{course.overview.about}</p>
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-3">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
          What you will learn
        </h2>
        <Bullets items={course.overview.youWillLearn} icon={<Target className="w-4 h-4" />} />
      </div>
      <p className="flex gap-3 rounded-2xl bg-brand-50 border border-brand-100 p-4 text-[15px] sm:text-base leading-relaxed text-slate-700">
        <Compass className="w-4 h-4 mt-1 shrink-0 text-brand-600" aria-hidden="true" />
        <span>
          You learn by doing here. Read a little, then try it. A wrong answer is fine: it shows you something new,
          and you&apos;ll get another go.
        </span>
      </p>
    </>
  );
}

interface LessonIntroCardProps {
  course: Course;
  lesson: Lesson;
  /** The first lesson also shows the course overview */
  isFirstLesson: boolean;
  /** "Lesson 2 of 4"; null for a course with one lesson */
  lessonCount: string | null;
  onStart: () => void;
  onOpenLessons: () => void;
  /** True while the learner's saved place is still being read: Start waits, so a tap cannot race the restore */
  checkingPlace?: boolean;
  /** Shown above Start, such as a storage warning */
  notice?: ReactNode;
}

export function LessonIntroCard({
  course,
  lesson,
  isFirstLesson,
  lessonCount,
  onStart,
  onOpenLessons,
  checkingPlace = false,
  notice,
}: LessonIntroCardProps) {
  return (
    <Frame onOpenLessons={onOpenLessons}>
      {isFirstLesson && (
        <section className="space-y-4" aria-labelledby="course-overview-heading">
          <p className={EYEBROW}>About this {course.mode}</p>
          <h1 tabIndex={-1} id="course-overview-heading" className="outline-none font-display text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
            {course.title}
          </h1>
          <CourseOverview course={course} />
        </section>
      )}

      <section className="space-y-3" aria-labelledby="lesson-intro-heading">
        <p className={EYEBROW}>{lessonCount ?? (isFirstLesson ? "First lesson" : "In this lesson")}</p>
        {isFirstLesson ? (
          <h2 id="lesson-intro-heading" className="font-display text-2xl text-slate-900 leading-snug">
            {lesson.title}
          </h2>
        ) : (
          <h1 tabIndex={-1} id="lesson-intro-heading" className="outline-none font-display text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
            {lesson.title}
          </h1>
        )}
        <p className="text-[15px] sm:text-base leading-relaxed text-slate-700">{lesson.intro}</p>
      </section>

      {notice}

      <div className="space-y-3">
        <PrimaryButton onClick={onStart} disabled={checkingPlace}>
          {checkingPlace ? "Checking your place…" : "Start lesson"}
        </PrimaryButton>
        {checkingPlace && (
          // Only appears if the place is still being checked after 8 seconds (see globals.css)
          <div className="reveal-late space-y-2 text-center text-sm text-slate-600">
            <p>Taking longer than usual. Check your connection, then reload.</p>
            <a
              href=""
              className="inline-flex items-center justify-center min-h-tap px-5 rounded-xl bg-white text-slate-900 text-sm font-bold hover:bg-slate-100 transition border-2 border-slate-900"
            >
              Reload
            </a>
          </div>
        )}
      </div>
    </Frame>
  );
}

export function LessonRecapCard({
  lesson,
  onContinue,
  onOpenLessons,
}: {
  lesson: Lesson;
  onContinue: () => void;
  onOpenLessons: () => void;
}) {
  return (
    <Frame onOpenLessons={onOpenLessons}>
      <section className="space-y-4" aria-labelledby="lesson-recap-heading">
        <p className={EYEBROW}>Lesson recap</p>
        <h1 tabIndex={-1} id="lesson-recap-heading" className="outline-none font-display text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
          What you learned
        </h1>
        <p className="text-sm text-slate-600">{lesson.title}</p>
        <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
          <Bullets items={lesson.recap} icon={<ListChecks className="w-4 h-4" />} />
        </div>
        {lesson.keyTerms.length > 0 && (
          <div className="space-y-2">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
              Key terms
            </h2>
            <ul className="flex flex-wrap gap-1.5">
              {lesson.keyTerms.map((t) => (
                <li key={t} className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
    </Frame>
  );
}

interface CourseFinishCardProps {
  course: Course;
  related: RelatedCourse | null;
  /** Every lesson is done, not only the last one */
  finished: boolean;
  onContinue: () => void;
  onOpenLessons: () => void;
}

export function CourseFinishCard({ course, related, finished, onContinue, onOpenLessons }: CourseFinishCardProps) {
  const noun = course.mode === "course" ? "course" : "tutorial";
  return (
    <Frame onOpenLessons={onOpenLessons}>
      <section className="space-y-5" aria-labelledby="course-finish-heading">
        <p className={EYEBROW}>{finished ? `You finished the ${noun}` : `You reached the end of the ${noun}`}</p>
        <h1 tabIndex={-1} id="course-finish-heading" className="outline-none font-display text-3xl sm:text-4xl text-slate-900 tracking-tight leading-tight">
          {course.title}
        </h1>

        <div className="space-y-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
            The big picture
          </h2>
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5">
            <Bullets items={course.finish.recap} icon={<ListChecks className="w-4 h-4" />} />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
            Do this now
          </h2>
          <div className="rounded-2xl bg-brand-50 border border-brand-100 p-4 sm:p-5">
            <Bullets items={course.finish.actionPoints} icon={<Target className="w-4 h-4" />} />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600">
            Next steps
          </h2>
          <p className="flex gap-3 text-[15px] sm:text-base leading-relaxed text-slate-700">
            <Compass className="w-4 h-4 mt-1 shrink-0 text-brand-600" aria-hidden="true" />
            <span>{course.finish.nextSteps}</span>
          </p>
        </div>

        {related && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-5 space-y-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-slate-600 flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              Try this next
            </p>
            <h2 className="font-display text-xl text-slate-900 leading-snug">{related.title}</h2>
            <p className="text-sm leading-relaxed text-slate-600">{related.summary}</p>
            <Link
              href={`/courses/${related.slug}/${related.firstLessonSlug}`}
              className="min-h-tap inline-flex items-center gap-1.5 font-semibold text-sm text-brand-700 underline underline-offset-2 hover:text-brand-900"
            >
              Start {related.title}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>
      <PrimaryButton onClick={onContinue}>Continue</PrimaryButton>
    </Frame>
  );
}
