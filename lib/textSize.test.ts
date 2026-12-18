import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";

// Pilot learners found the small text hard to read on phones (docs/DESIGN.md, Type Scale).
const files = (dir: string, ext: string): string[] =>
  fs
    .readdirSync(dir, { recursive: true, encoding: "utf-8" })
    .filter((f) => f.endsWith(ext))
    .map((f) => path.join(dir, f));

describe("text size minimums", () => {
  it("no component uses text below 12px, or a smaller size on phones than on desktop", () => {
    for (const file of [...files("components", ".tsx"), ...files("app", ".tsx")]) {
      const src = fs.readFileSync(file, "utf-8");
      expect(src, file).not.toMatch(/text-\[(\d|1[01])(\.\d+)?px\]/);
      expect(src, file).not.toMatch(/text-xs sm:text-sm/);
      // Lesson text is 16px on phones (docs/DESIGN.md, Body Standard)
      expect(src, file).not.toMatch(/text-sm sm:text-base/);
    }
  });

  it("diagram text is at least 12px on a 375px phone", () => {
    // Drawing widths measured at 375px (2026-12-18): reading card 317px, diagram 319px,
    // scene and animation 327px. The narrowest one sets the rule for every drawing.
    for (const file of files("content/courses", ".json")) {
      const svgs = fs.readFileSync(file, "utf-8").match(/<svg[^"]*/g) ?? [];
      for (const svg of svgs) {
        const width = Number(svg.match(/viewBox='[\d.]+ [\d.]+ ([\d.]+)/)?.[1]);
        expect(width, `${file}: viewBox`).toBeGreaterThan(0);
        for (const size of svg.match(/font-size='[\d.]+'/g) ?? []) {
          expect((Number(size.slice(11, -1)) * 317) / width, `${file}: font-size ${size}`).toBeGreaterThanOrEqual(12);
        }
      }
    }
  });
});
