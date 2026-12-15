import { describe, it, expect } from "vitest";
import { getAllCourses, getAllLessonParams, getLesson } from "./content";

// Every lesson drawing is announced to screen readers as one picture with a
// description: role='img' plus a non-empty aria-label on its <svg> tag.
describe("lesson drawings have a screen-reader label", () => {
  getAllCourses(); // fails early if content is invalid
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    for (const screen of getLesson(courseSlug, lessonSlug).screens) {
      const svgTags = JSON.stringify(screen.widgetData).match(/<svg\b[^>]*>/g) ?? [];
      if (svgTags.length === 0) continue;
      it(`${courseSlug}/${lessonSlug} / ${screen.id}`, () => {
        for (const tag of svgTags) {
          expect(tag, "role='img' missing").toMatch(/\srole=['"]img['"]/);
          expect(tag, "aria-label missing or empty").toMatch(/\saria-label=['"][^'"]*\S[^'"]*['"]/);
        }
      });
    }
  }
});
