import { describe, it, expect } from "vitest";
import { getAllCourses, getAllLessonParams, getLesson } from "./content";

// Words in a diagram box must stay readable (4.5:1) at full strength and when
// another box is picked and this box's shape fades (app/globals.css .diagram-canvas).
const CANVAS = "#f2ebdd"; // surface-read, behind every diagram
const FADED_OPACITY = 0.55;
const MIN_RATIO = 4.5;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (c: number[]) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const blend = (fg: number[], alpha: number, bg: number[]) => fg.map((v, i) => v * alpha + bg[i] * (1 - alpha));
const HEX = /^#[0-9a-fA-F]{6}$/;

describe("diagram words are readable, also when faded", () => {
  getAllCourses(); // fails early if content is invalid
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    for (const screen of getLesson(courseSlug, lessonSlug).screens) {
      const svg = "diagramSvg" in screen.widgetData ? screen.widgetData.diagramSvg : undefined;
      if (!svg) continue;
      it(`${courseSlug}/${lessonSlug} / ${screen.id}`, () => {
        const groups = Array.from(svg.matchAll(/<g data-node=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/g>/g));
        expect(groups.length).toBeGreaterThan(0);
        for (const [, node, body] of groups) {
          const shapeFill = body.match(/<(?:rect|circle|ellipse|path|polygon)\b[^>]*\bfill=['"]([^'"]+)['"]/)?.[1];
          const full = shapeFill && HEX.test(shapeFill) ? rgb(shapeFill) : rgb(CANVAS);
          const faded = blend(full, FADED_OPACITY, rgb(CANVAS));
          for (const [, textFill] of Array.from(body.matchAll(/<text\b[^>]*\bfill=['"]([^'"]+)['"]/g))) {
            expect(textFill, `${node}: text colour must be a #rrggbb value`).toMatch(HEX);
            const text = rgb(textFill);
            expect(ratio(text, full), `${node} ${textFill} on ${shapeFill}`).toBeGreaterThanOrEqual(MIN_RATIO);
            expect(ratio(text, faded), `${node} ${textFill} on faded ${shapeFill}`).toBeGreaterThanOrEqual(MIN_RATIO);
          }
        }
      });
    }
  }
});
