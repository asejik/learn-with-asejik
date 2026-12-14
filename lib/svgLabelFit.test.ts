import { describe, it, expect } from "vitest";
import { decodeEntities, estimateTextWidth, findCrowdedShapes, findLabelOverflows } from "./svgLabelFit";

// Widths measured in the browser on learn.asejik.com (Inter, SVG units),
// 2026-11-22, in bold except "(Waiter)" (regular). Bold is the widest weight
// used, so the table also covers regular text. The estimate must never be
// narrower than the real text.
const MEASURED: Array<[string, number, number]> = [
  ["3. Response", 12, 71.9],
  ["1. Request", 12, 59.8],
  ["2. Server", 12, 53.1],
  ["Response", 12, 57.9],
  ["Request", 12, 48.2],
  ["Server", 12, 39.1],
  ["Client", 12, 34.4],
  ["API", 12, 20.1],
  ["(Waiter)", 10, 37.5],
  ["MMMMMMMM", 12, 89.4],
  ["iiiiiiii", 12, 26],
];

const svg = (body: string) => `<svg viewBox='0 0 500 120'>${body}</svg>`;

describe("estimateTextWidth", () => {
  it("is never narrower than the measured browser width", () => {
    for (const [text, fontSize, measured] of MEASURED) {
      expect(estimateTextWidth(text, fontSize), text).toBeGreaterThanOrEqual(measured);
    }
  });
});

describe("findLabelOverflows", () => {
  it("flags the label that touched its circle on the live site", () => {
    const original = svg(
      "<circle cx='430' cy='60' r='35' stroke-width='2'/>" +
        "<text x='430' y='65' font-size='12' text-anchor='middle' font-weight='bold'>3. Response</text>"
    );
    const problems = findLabelOverflows(original);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain('"3. Response"');
  });

  it("accepts a label with room to spare", () => {
    const roomy = svg(
      "<circle cx='70' cy='60' r='40' stroke-width='2'/>" +
        "<text x='70' y='73' font-size='12' text-anchor='middle'>Response</text>"
    );
    expect(findLabelOverflows(roomy)).toEqual([]);
  });

  it("flags a label that overflows its rectangle", () => {
    const tight = svg(
      "<rect x='10' y='30' width='50' height='40' stroke-width='2'/>" +
        "<text x='35' y='55' font-size='12' text-anchor='middle'>Response</text>"
    );
    expect(findLabelOverflows(tight)[0]).toContain("rectangle");
  });

  it("ignores labels on open background", () => {
    const free = svg(
      "<circle cx='70' cy='60' r='20'/>" + "<text x='300' y='60' font-size='12'>A long caption here</text>"
    );
    expect(findLabelOverflows(free)).toEqual([]);
  });

  it("flags a label that runs into a shape from outside", () => {
    const crossing = svg(
      "<circle cx='100' cy='60' r='30'/>" + "<text x='20' y='64' font-size='12'>A long caption</text>"
    );
    expect(findLabelOverflows(crossing)[0]).toContain("runs into a circle");
  });

  it("fails closed on attributes that move or resize text", () => {
    for (const extra of [
      "<g transform='scale(2)'></g>",
      "<text x='70' y='60' dy='4' font-size='12'>Hi</text>",
      "<text x='70' y='60' style='font-size:20px' font-size='12'>Hi</text>",
      "<ellipse cx='70' cy='60' rx='40' ry='20'/>",
    ]) {
      expect(findLabelOverflows(svg(extra)).join(" "), extra).toContain("cannot measure");
    }
  });

  it("counts characters outside the table as full width", () => {
    expect(estimateTextWidth("é", 10)).toBe(10);
  });

  it("measures entities as the characters they show", () => {
    expect(decodeEntities("Q&amp;A &lt;3 &quot;hi&quot; &#8358;5 &#x20A6;5 &unknown;")).toBe('Q&A <3 "hi" ₦5 ₦5 &unknown;');
    // "&amp;" is one character wide, so this label fits; measured raw it would not
    const label = svg(
      "<rect x='10' y='30' width='60' height='40' stroke-width='2'/>" +
        "<text x='40' y='55' font-size='12' text-anchor='middle'>Q&amp;A ok</text>"
    );
    expect(findLabelOverflows(label)).toEqual([]);
    // A decoded &lt; is text, not a nested tag
    const lessThan = svg(
      "<rect x='10' y='30' width='60' height='40' stroke-width='2'/>" +
        "<text x='40' y='55' font-size='12' text-anchor='middle'>1 &lt; 2</text>"
    );
    expect(findLabelOverflows(lessThan)).toEqual([]);
  });

  it("fails closed on markup it cannot measure", () => {
    const nested = svg(
      "<circle cx='70' cy='60' r='40'/>" +
        "<text x='70' y='60' font-size='12'><tspan>Two</tspan><tspan>lines</tspan></text>"
    );
    expect(findLabelOverflows(nested)[0]).toContain("nested tags");
  });
});

describe("findCrowdedShapes", () => {
  // The phone screen from the "Guess the Next Word" poster (owner report, 2026-12-05)
  const screen = "<rect x='68' y='30' width='224' height='180' rx='8' fill='#fbf7ef'/>";
  const phone = (body: string) => `<svg viewBox='0 0 360 262'>${screen}${body}</svg>`;

  it("flags the chat bubble that touched the phone screen's edge", () => {
    const original = phone("<rect x='68' y='70' width='216' height='30' rx='12' fill='#ede9fe' stroke='#a78bfa' stroke-width='2'/>");
    const problems = findCrowdedShapes(original);
    expect(problems).toHaveLength(1);
    expect(problems[0]).toContain("left gap -1");
  });

  it("flags a bubble with a gap smaller than the padding", () => {
    const tight = phone("<rect x='72' y='70' width='150' height='30' fill='#fff'/>");
    expect(findCrowdedShapes(tight)[0]).toContain("left gap 4");
  });

  it("accepts a bubble with room on every side", () => {
    const roomy = phone("<rect x='76' y='70' width='150' height='30' fill='#fff' stroke='#000' stroke-width='2'/>");
    expect(findCrowdedShapes(roomy)).toEqual([]);
  });

  it("accepts a header bar flush with the top of its screen", () => {
    expect(findCrowdedShapes(phone("<rect x='68' y='30' width='224' height='30' rx='8' fill='#e0f2fe'/>"))).toEqual([]);
  });

  it("does not check outlines drawn over other shapes", () => {
    expect(findCrowdedShapes(phone("<rect x='60' y='120' width='236' height='60' fill='none' stroke='#000'/>"))).toEqual([]);
  });

  it("does not check details on a small drawn object such as a bank card", () => {
    const card = "<svg><rect x='193' y='118' width='36' height='23' fill='#0284c7'/><rect x='198' y='125' width='8' height='7' fill='#fcd34d'/></svg>";
    expect(findCrowdedShapes(card)).toEqual([]);
  });

  it("does not treat a long ground line as sitting in a short bar", () => {
    const bars = "<svg><rect x='60' y='180' width='60' height='30' fill='#94a3b8'/><rect x='40' y='209' width='280' height='2' fill='#c4b6a1'/></svg>";
    expect(findCrowdedShapes(bars)).toEqual([]);
  });

  it("flags a circle that touches its box", () => {
    expect(findCrowdedShapes(phone("<circle cx='72' cy='100' r='4' fill='#000'/>"))[0]).toContain("circle");
  });
});
