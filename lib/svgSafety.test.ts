import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { unsafeSvgProblems } from "./svgSafety";
import { LessonSvgSchema } from "./schema";

const SAFE =
  "<svg viewBox='0 0 100 40' xmlns='http://www.w3.org/2000/svg'><defs><marker id='a'/></defs>" +
  "<g data-node='n1'><rect width='10' height='10'/><use href='#a'/><text x='5' y='20' font-size='8'>Turn on = off</text></g></svg>";

describe("lesson SVG safety (P16-S06)", () => {
  it("passes a plain diagram, including # links and the word 'on' in text", () => {
    expect(unsafeSvgProblems(SAFE)).toEqual([]);
    expect(LessonSvgSchema.safeParse(SAFE).success).toBe(true);
  });

  it.each([
    ["<svg onload=alert(1)>", /event attribute onload/],
    ["<svg><rect onclick='x()'/></svg>", /event attribute onclick/],
    ["<svg><script>alert(1)</script></svg>", /<script>/],
    ["<svg><SCRIPT >x</SCRIPT></svg>", /<script>/],
    ["<svg><foreignObject><div/></foreignObject></svg>", /<foreignObject>/],
    ["<svg><iframe/></svg>", /<iframe>/],
    ["<svg><embed src='x'/></svg>", /<embed>/],
    ["<svg><a href='javascript:alert(1)'><text>x</text></a></svg>", /javascript:/],
    ["<svg><image href='https://example.com/x.png'/></svg>", /must point inside the picture/],
    ["<svg><use xlink:href='data:image/svg+xml,x'/></svg>", /must point inside the picture/],
    ["<svg><img src=x></svg>", /src attributes/],
    ["<div><svg></svg></div>", /must start with <svg/],
  ])("rejects %s", (svg, problem) => {
    expect(unsafeSvgProblems(svg).join("; ")).toMatch(problem);
    const result = LessonSvgSchema.safeParse(svg);
    expect(result.success).toBe(false);
  });
});

describe("security headers (P16-S05)", () => {
  const csp = readFileSync("public/_headers", "utf8").match(/Content-Security-Policy: (.+)/)?.[1] ?? "";

  it("has a policy", () => expect(csp).not.toBe(""));
  it("does not allow eval", () => expect(csp).not.toContain("unsafe-eval"));
  it("talks only to this site", () => expect(csp).toMatch(/connect-src 'self';/));
  it("sends forms only to this site", () => expect(csp).toMatch(/form-action 'self'/));
});
