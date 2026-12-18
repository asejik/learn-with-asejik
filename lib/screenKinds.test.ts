import { describe, expect, it } from "vitest";
import { SCREEN_KIND, isQuestionScreen } from "./screenKinds";

describe("screen kinds", () => {
  it("splits the screen types into questions and teaching", () => {
    const questions = Object.keys(SCREEN_KIND).filter((t) => SCREEN_KIND[t as keyof typeof SCREEN_KIND] === "question");
    expect(questions.sort()).toEqual(["choice", "cloze", "conversation", "matchPairs", "swipeDeck"]);
    expect(isQuestionScreen("reading")).toBe(false);
    expect(isQuestionScreen("animation")).toBe(false);
    expect(isQuestionScreen("choice")).toBe(true);
  });
});
