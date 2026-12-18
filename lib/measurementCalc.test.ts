import { describe, it, expect } from "vitest";
import { checkEntry, computeResult, convertEntry, formatLength, formatNumber, parseLength, sampleEntry } from "./measurementCalc";

const bust = { id: "bust", label: "Bust", minCm: 70, maxCm: 150, sampleCm: 92 };
const waist = { id: "waist", label: "Waist", minCm: 50, maxCm: 140, sampleCm: 74 };

describe("reading what the learner typed", () => {
  it("reads whole numbers and decimals", () => {
    expect(parseLength("92")).toBe(92);
    expect(parseLength(" 92.5 ")).toBe(92.5);
    expect(parseLength(".5")).toBe(0.5);
  });

  it("reads tape-measure fractions, written either way", () => {
    expect(parseLength("36 1/4")).toBe(36.25);
    expect(parseLength("36¼")).toBe(36.25);
    expect(parseLength("36 ½")).toBe(36.5);
    expect(parseLength("¾")).toBe(0.75);
    expect(parseLength("3/8")).toBe(0.375);
  });

  it("refuses anything that is not one length", () => {
    for (const junk of ["", "  ", "abc", "92cm", "1/0", "36 1/4 1/2", "-5", "9..2", "1e3", "½¼"]) {
      expect(parseLength(junk), junk).toBeNull();
    }
  });
});

describe("rounding and showing lengths", () => {
  it("rounds centimetres to the nearest half", () => {
    expect(formatLength(51, "cm")).toBe("51 cm");
    expect(formatLength(51.3, "cm")).toBe("51.5 cm");
    expect(formatLength(51.2, "cm")).toBe("51 cm");
  });

  it("shows inches to the nearest quarter, as a tape measure does", () => {
    expect(formatLength(92, "in")).toBe("36¼ in"); // 36.22 in
    expect(formatLength(2.54 * 13.5, "in")).toBe("13½ in");
    expect(formatLength(2.54 * 0.75, "in")).toBe("¾ in");
    expect(formatLength(2.54 * 5, "in")).toBe("5 in");
  });

  it("keeps the sign of a result below zero, and never shows -0", () => {
    expect(formatLength(-3, "cm")).toBe("-3 cm");
    expect(formatLength(-2.54 * 1.25, "in")).toBe("-1¼ in");
    expect(formatLength(-0.1, "cm")).toBe("0 cm");
  });

  it("writes a number for an entry box without the unit", () => {
    expect(formatNumber(92.5, "cm")).toBe("92.5");
    expect(formatNumber(36.25, "in")).toBe("36¼");
  });
});

describe("checking an entry", () => {
  it("gives the length in cm for a sensible entry, in either unit", () => {
    expect(checkEntry("92", bust, "cm")).toEqual({ cm: 92 });
    const inches = checkEntry("36 1/4", bust, "in");
    expect("cm" in inches && inches.cm).toBeCloseTo(92.075);
  });

  it("asks for a number when the box is empty or not a number", () => {
    expect(checkEntry("", bust, "cm")).toEqual({ problem: "empty", message: "Enter a number for Bust" });
    expect(checkEntry("abc", bust, "cm")).toEqual({ problem: "not-a-number", message: "Enter a number, like 92 or 92.5" });
    expect(checkEntry("abc", bust, "in")).toEqual({ problem: "not-a-number", message: "Enter a number, like 36 or 36 1/4" });
  });

  it("says when a number looks too small or too large, with the range in the learner's unit", () => {
    expect(checkEntry("36", bust, "cm")).toEqual({
      problem: "too-small",
      message: "That looks too small for Bust: between 70 and 150 cm. Check you measured in cm.",
    });
    expect(checkEntry("92", bust, "in")).toEqual({
      problem: "too-large",
      message: "That looks too large for Bust: between 27½ and 59 in. Check you measured in inches.",
    });
  });
});

describe("results", () => {
  const halfWidth = { label: "Half block width", add: [{ field: "bust", times: 0.5 }], plusCm: 5 };
  const reduction = { label: "Waist reduction", add: [{ field: "bust", times: 0.5 }, { field: "waist", times: -0.5 }], plusCm: 3 };

  it("adds each measurement times its number, plus the fixed cm", () => {
    expect(computeResult(halfWidth, { bust: 92 })).toBe(51);
    expect(computeResult(reduction, { bust: 92, waist: 74 })).toBe(12);
  });

  it("waits until every measurement it uses is entered", () => {
    expect(computeResult(reduction, { bust: 92 })).toBeNull();
  });
});

describe("switching units and filling the sample", () => {
  it("converts what is already typed into the other unit", () => {
    expect(convertEntry("92", "cm", "in")).toBe("36¼");
    expect(convertEntry("36¼", "in", "cm")).toBe("92");
  });

  it("leaves an entry it cannot read as it is, so the learner sees their own typing", () => {
    expect(convertEntry("abc", "cm", "in")).toBe("abc");
    expect(convertEntry("", "cm", "in")).toBe("");
  });

  it("fills the sample person's measurement in the learner's unit", () => {
    expect(sampleEntry(waist, "cm")).toBe("74");
    expect(sampleEntry(waist, "in")).toBe("29¼");
  });
});
