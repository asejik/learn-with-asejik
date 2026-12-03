import fs from "fs";
import path from "path";
import { describe, it, expect } from "vitest";
import { parseParagraph, formattingProblems } from "./inlineFormat";

describe("paragraph formatting", () => {
  it("turns '- ' lines into one list and **text** into bold", () => {
    expect(parseParagraph("Most scams run in four steps:\n- **Contact:** a call\n- **Story:** a problem")).toEqual([
      { kind: "text", spans: [{ text: "Most scams run in four steps:", bold: false }] },
      {
        kind: "list",
        items: [
          [{ text: "Contact:", bold: true }, { text: " a call", bold: false }],
          [{ text: "Story:", bold: true }, { text: " a problem", bold: false }],
        ],
      },
    ]);
  });

  it("leaves a plain paragraph as one block of text", () => {
    expect(parseParagraph("Plain text - with a dash.")).toEqual([
      { kind: "text", spans: [{ text: "Plain text - with a dash.", bold: false }] },
    ]);
  });

  it("reports characters that would show on screen", () => {
    expect(formattingProblems("**Contact:** fine")).toEqual([]);
    expect(formattingProblems("**unclosed")).toHaveLength(1);
    expect(formattingProblems("dial codes start with * and end with #")).toEqual([]);
    expect(formattingProblems("a `code` word")).toHaveLength(1);
    expect(formattingProblems("* wrong bullet")).not.toHaveLength(0);
  });

  it("only reading paragraphs use formatting: other lesson text has no ** or backticks", () => {
    const dir = "content/courses";
    for (const file of fs.readdirSync(dir, { recursive: true, encoding: "utf-8" }).filter((f) => f.endsWith(".json"))) {
      const json = JSON.parse(fs.readFileSync(path.join(dir, file), "utf-8"));
      const walk = (value: unknown, key: string): void => {
        if (typeof value === "string") {
          expect(/\*\*|`/.test(value), `${file}: ${key}: ${value}`).toBe(false);
        } else if (Array.isArray(value)) {
          value.forEach((v) => walk(v, key));
        } else if (value && typeof value === "object") {
          for (const [k, v] of Object.entries(value)) if (k !== "paragraphs") walk(v, k);
        }
      };
      walk(json, "");
    }
  });
});
