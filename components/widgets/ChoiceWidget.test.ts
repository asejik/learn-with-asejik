import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import ChoiceWidget from "./ChoiceWidget";
import { ChoiceWidgetDataSchema } from "@/lib/schema";

// Renders the choice screen to HTML (no browser needed) to check where option pictures go.
const curve = (d: string) =>
  `<svg viewBox='0 0 200 120' xmlns='http://www.w3.org/2000/svg'><path d='${d}' fill='none' stroke='#1b1612' stroke-width='2.5'/></svg>`;

function render(withPictures: boolean) {
  const data = ChoiceWidgetDataSchema.parse({
    question: "Which back armhole is right?",
    options: [
      { id: "a", text: "A gentle curve", ...(withPictures && { svg: curve("M40 10 C 60 80 120 110 180 110") }) },
      { id: "b", text: "A deep scoop", ...(withPictures && { svg: curve("M40 10 C 40 110 150 60 180 110") }) },
    ],
    correctOptionIds: ["a"],
    explanation: "A gentle curve lets the arm move.",
  });
  const html = renderToStaticMarkup(
    createElement(ChoiceWidget, { screenId: "s1", data, onSubmitAnswer: () => {}, isAnswered: false })
  );
  // Each option button's inner HTML, keyed by its words
  const buttons = Array.from(html.matchAll(/<button[^>]*aria-pressed[^>]*>([\s\S]*?)<\/button>/g)).map((m) => m[1]);
  return { html, buttons };
}

describe("choice options with pictures", () => {
  it("shows each picture inside its own option, above the option's words", () => {
    const { buttons } = render(true);
    expect(buttons).toHaveLength(2);
    for (const inner of buttons) {
      expect(inner).toMatch(/<svg[\s\S]*<\/svg>[\s\S]*(A gentle curve|A deep scoop)/);
    }
  });

  it("hides the picture from screen readers, so the option is named by its words", () => {
    const { buttons } = render(true);
    for (const inner of buttons) {
      expect(inner).toMatch(/<span[^>]*aria-hidden="true"[^>]*><svg/);
    }
  });

  it("renders options without pictures exactly as before: no picture box", () => {
    const { html } = render(false);
    expect(html).not.toContain("<svg viewBox='0 0 200 120'");
  });
});
