import { describe, expect, it } from "vitest";
import { shuffled, shuffledApart } from "./shuffle";
import { getAllLessonParams, getLesson } from "./content";

/** A repeatable stand-in for Math.random */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
}

describe("answer shuffling", () => {
  const items = ["a", "b", "c", "d"];

  it("keeps every item exactly once and leaves the original alone", () => {
    const out = shuffled(items, seeded(1));
    expect([...out].sort()).toEqual(items);
    expect(items).toEqual(["a", "b", "c", "d"]);
  });

  it("gives different orders for different random draws", () => {
    const orders = new Set(Array.from({ length: 20 }, (_, i) => shuffled(items, seeded(i + 1)).join("")));
    expect(orders.size).toBeGreaterThan(5);
  });

  it("puts the first item in every place over many showings", () => {
    const places = new Set(Array.from({ length: 50 }, (_, i) => shuffled(items, seeded(i + 1)).indexOf("a")));
    expect(places).toEqual(new Set([0, 1, 2, 3]));
  });

  it("never leaves a matching item straight across from its pair", () => {
    for (let i = 1; i <= 50; i++) {
      const out = shuffledApart(items, seeded(i));
      expect([...out].sort()).toEqual(items);
      out.forEach((item, place) => expect(item).not.toBe(items[place]));
    }
    // Even a draw that always returns the same order still ends apart
    expect(shuffledApart(items, () => 0.999)).not.toContain(undefined);
    shuffledApart(items, () => 0.999).forEach((item, place) => expect(item).not.toBe(items[place]));
  });
});

// Answers are shown in a random order, so none may point at another by place
const POSITIONAL = /\b(as|see) (above|below)\b|\b(ones?|options?|answers?|choices?|replies) (above|below)\b|\b(all|none|both) of (these|them|the above)\b|\boption [a-e]\b|\b(first|last|previous|next) (one|option|answer)\b/i;

// Explanations, feedback and hints on these screens must not say "the second prompt":
// the answers they refer to move every time
const SHUFFLED = ["choice", "cloze", "conversation", "matchPairs"];
const PLACE_NAMED = /\bthe (first|second|third|fourth|last) (prompt|option|answer|reply|choice|message|version|statement|pair|word)s?\b/i;

/** Every string inside a screen's data, except drawings */
function allText(value: unknown): string[] {
  if (typeof value === "string") return value.trimStart().startsWith("<svg") ? [] : [value];
  if (Array.isArray(value)) return value.flatMap(allText);
  if (value && typeof value === "object") return Object.values(value).flatMap(allText);
  return [];
}

describe("answer text works in any order", () => {
  for (const { courseSlug, lessonSlug } of getAllLessonParams()) {
    it(`${courseSlug}/${lessonSlug}`, () => {
      const texts: string[] = [];
      for (const s of getLesson(courseSlug, lessonSlug).screens) {
        if (s.widgetType === "choice") texts.push(...s.widgetData.options.map((o) => o.text));
        if (s.widgetType === "cloze") texts.push(...s.widgetData.options);
        if (s.widgetType === "conversation") s.widgetData.turns.forEach((t) => texts.push(...t.replies.map((r) => r.text)));
        if (s.widgetType === "matchPairs") texts.push(...s.widgetData.pairs.flatMap((p) => [p.left, p.right]));
      }
      expect(texts.filter((t) => POSITIONAL.test(t))).toEqual([]);
    });

    it(`${courseSlug}/${lessonSlug}: feedback and hints name answers by what they say`, () => {
      const texts: string[] = [];
      for (const s of getLesson(courseSlug, lessonSlug).screens) {
        if (SHUFFLED.includes(s.widgetType)) texts.push(...allText(s.widgetData), ...allText(s.aiTutor));
      }
      expect(texts.filter((t) => PLACE_NAMED.test(t))).toEqual([]);
    });
  }

  it("catches answers that point at another by place", () => {
    expect(POSITIONAL.test("All of the above")).toBe(true);
    expect(POSITIONAL.test("Both of these")).toBe(true);
    expect(POSITIONAL.test("Same as option B")).toBe(true);
    expect(POSITIONAL.test("The options above are wrong")).toBe(true);
    expect(POSITIONAL.test("Call the number on your card")).toBe(false);
    expect(POSITIONAL.test("A price far below every other seller")).toBe(false);
    expect(PLACE_NAMED.test("The second prompt gives her real prices")).toBe(true);
    expect(PLACE_NAMED.test("A second loss on top of the first one")).toBe(false);
    expect(PLACE_NAMED.test("The prompt with her real prices")).toBe(false);
  });
});
