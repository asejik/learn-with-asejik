import { describe, it, expect } from "vitest";
import { getAllLessonParams, getLesson } from "./content";

// A fill-in Tutor hint helps the learner think; it never names the missing word
// (case ignored, whole word, also with a plural or -ed/-ing ending)
function hintsGivingAnswer(screens: ReturnType<typeof getLesson>["screens"]): string[] {
  const found: string[] = [];
  for (const s of screens) {
    if (s.widgetType !== "cloze" || !s.aiTutor) continue;
    const answer = s.widgetData.correctAnswer.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const named = new RegExp(`\\b${answer}(s|es|ed|ing)?\\b`, "i");
    if (named.test(JSON.stringify(s.aiTutor))) found.push(s.id);
  }
  return found;
}

describe("fill-in hints do not give the answer away", () => {
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      expect(hintsGivingAnswer(getLesson(courseSlug, lessonSlug).screens)).toEqual([]);
    });
  }

  it("catches a hint that names the answer", () => {
    const screens = [
      {
        id: "s1",
        widgetType: "cloze",
        widgetData: { correctAnswer: "check" },
        aiTutor: { review: "Ask clearly, then check what comes back." },
      },
    ] as unknown as ReturnType<typeof getLesson>["screens"];
    expect(hintsGivingAnswer(screens)).toEqual(["s1"]);
  });
});
