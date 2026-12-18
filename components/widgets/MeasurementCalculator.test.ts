import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import ReadingWidget from "./ReadingWidget";
import { ReadingWidgetDataSchema } from "@/lib/schema";

// Renders a reading screen with a calculator to HTML (no browser needed), as it first shows.
function render(withCalculator: boolean) {
  const data = ReadingWidgetDataSchema.parse({
    paragraphs: ["Enter your numbers."],
    ...(withCalculator && {
      calculator: {
        sampleName: "Amina",
        fields: [
          { id: "bust", label: "Bust", minCm: 70, maxCm: 150, sampleCm: 92 },
          { id: "waist", label: "Waist", minCm: 50, maxCm: 140, sampleCm: 74 },
        ],
        results: [{ label: "Waist reduction", add: [{ field: "bust", times: 0.5 }, { field: "waist", times: -0.5 }], plusCm: 3 }],
      },
    }),
  });
  return renderToStaticMarkup(createElement(ReadingWidget, { screenId: "s1", data, onSubmitAnswer: () => {}, isAnswered: false, onContinue: () => {} }));
}

describe("measurement calculator on a reading screen", () => {
  it("labels every box with its measurement and range, in cm to start", () => {
    const html = render(true);
    for (const [name, range] of [["Bust", "70 to 150 cm"], ["Waist", "50 to 140 cm"]]) {
      const label = new RegExp(`<label for="([^"]+)"[^>]*>${name} <span[^>]*>\\(${range}\\)</span></label>`).exec(html);
      expect(label, name).not.toBeNull();
      expect(html).toContain(`id="${label![1]}" type="text" inputMode="decimal"`);
    }
    expect(html).toMatch(/aria-pressed="true"[^>]*>cm</);
    expect(html).toMatch(/aria-pressed="false"[^>]*>inches</);
  });

  it("offers the sample person's measurements and says the numbers stay on the page", () => {
    const html = render(true);
    expect(html).toContain("Use Amina’s measurements");
    expect(html).toContain("Your numbers stay on this page. They are not saved or sent.");
  });

  it("waits for numbers before showing results, and shows no problems before anything is typed", () => {
    const html = render(true);
    expect(html).toMatch(/<dt[^>]*>Waist reduction<\/dt><dd[^>]*>Enter the numbers above<\/dd>/);
    expect(html).not.toContain("aria-invalid");
    expect(html).not.toContain("Enter a number");
  });

  it("is not shown on a reading screen without one", () => {
    expect(render(false)).not.toContain("Your numbers");
  });
});
