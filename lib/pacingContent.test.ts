import { describe, it, expect } from "vitest";
import { checkLessonSize, getAllLessonParams, getLesson, LESSON_SIZE_LIMIT_BYTES } from "./content";
import type { Lesson } from "./schema";

// Course checklist: no more than two question screens in a row without some
// teaching. Reading, diagram, scene and animation screens count as teaching.
const QUESTION_TYPES = new Set<Lesson["screens"][number]["widgetType"]>([
  "cloze",
  "choice",
  "swipeDeck",
  "matchPairs",
  "conversation",
]);

function longestQuestionRun(screens: Lesson["screens"]): number {
  let run = 0;
  let longest = 0;
  for (const screen of screens) {
    run = QUESTION_TYPES.has(screen.widgetType) ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  return longest;
}

describe("no more than two questions in a row", () => {
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      expect(longestQuestionRun(getLesson(courseSlug, lessonSlug).screens)).toBeLessThanOrEqual(2);
    });
  }

  it("counts a run of questions and resets on a teaching screen", () => {
    const screens = ["reading", "cloze", "choice", "diagramExplorer", "swipeDeck", "matchPairs", "conversation"].map(
      (widgetType) => ({ widgetType })
    ) as unknown as Lesson["screens"];
    expect(longestQuestionRun(screens)).toBe(3);
  });
});

describe("lesson size limit", () => {
  it("allows a lesson at the limit and rejects one over it", () => {
    expect(() => checkLessonSize(LESSON_SIZE_LIMIT_BYTES, "c/l")).not.toThrow();
    expect(() => checkLessonSize(LESSON_SIZE_LIMIT_BYTES + 1, "c/l")).toThrow(/limit is 200 KB/);
  });
});

// A first screen has nothing to recap yet, so its Tutor button must say Explain
describe("every screen has its own Tutor hint", () => {
  // Without one the Tutor falls back to a generic note.
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      const missing = getLesson(courseSlug, lessonSlug)
        .screens.filter((s) => !(s.aiTutor?.explain || s.aiTutor?.review || s.aiTutor?.recap))
        .map((s) => s.id);
      expect(missing).toEqual([]);
    });
  }
});

describe("a lesson's first screen has no recap hint", () => {
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      expect(getLesson(courseSlug, lessonSlug).screens[0].aiTutor?.recap).toBeUndefined();
    });
  }
});

// Course checklist: no screen long enough to feel like a wall of text
export const MAX_READING_WORDS = 120;
const readingWords = (paragraphs: string[]) => paragraphs.join(" ").split(/\s+/).filter(Boolean).length;

describe(`reading screens have ${MAX_READING_WORDS} words or fewer`, () => {
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      const long = getLesson(courseSlug, lessonSlug)
        .screens.filter((s) => s.widgetType === "reading" && readingWords(s.widgetData.paragraphs) > MAX_READING_WORDS)
        .map((s) => s.id);
      expect(long).toEqual([]);
    });
  }
});
