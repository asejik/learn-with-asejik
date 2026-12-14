import { describe, expect, it } from "vitest";
import { choiceMarkLabel, describeMultiSelectResult, markChoice } from "./choiceMarks";

const CORRECT = ["opt-1", "opt-3", "opt-5"];

describe("markChoice", () => {
  it("marks only the learner's picks, as right or not an answer", () => {
    const picked = ["opt-2", "opt-3"];
    expect(markChoice("opt-3", CORRECT, picked)).toBe("right-pick");
    expect(markChoice("opt-2", CORRECT, picked)).toBe("wrong-pick");
    // A missed answer and an unpicked wrong option stay unmarked
    expect(markChoice("opt-1", CORRECT, picked)).toBeNull();
    expect(markChoice("opt-4", CORRECT, picked)).toBeNull();
  });

  it("marks missed answers only when the answer is shown", () => {
    const picked = ["opt-2", "opt-3"];
    expect(markChoice("opt-1", CORRECT, picked, true)).toBe("missed");
    expect(markChoice("opt-5", CORRECT, picked, true)).toBe("missed");
    expect(markChoice("opt-4", CORRECT, picked, true)).toBeNull();
    expect(markChoice("opt-3", CORRECT, picked, true)).toBe("right-pick");
    expect(markChoice("opt-2", CORRECT, picked, true)).toBe("wrong-pick");
  });
});

describe("choiceMarkLabel", () => {
  it("says what the mark means in words", () => {
    expect(choiceMarkLabel("right-pick", true)).toBe("Right pick");
    expect(choiceMarkLabel("wrong-pick", true)).toBe("Not one of the answers");
    expect(choiceMarkLabel("wrong-pick", false)).toBe("Not the answer");
    expect(choiceMarkLabel("missed", true)).toBe("Missed: one of the answers");
    expect(choiceMarkLabel("missed", false)).toBe("The right answer");
  });
});

describe("describeMultiSelectResult", () => {
  it("counts found answers and wrong picks (the owner's case: one right, one wrong)", () => {
    expect(describeMultiSelectResult(CORRECT, ["opt-1", "opt-2"])).toBe(
      "You found 1 of the 3 answers. 1 of your picks is not an answer."
    );
  });

  it("leaves out a clause whose count is 0", () => {
    expect(describeMultiSelectResult(CORRECT, ["opt-1", "opt-3"])).toBe("You found 2 of the 3 answers.");
    expect(describeMultiSelectResult(CORRECT, ["opt-2", "opt-4"])).toBe(
      "You found none of the 3 answers. 2 of your picks are not answers."
    );
  });

  it("says all were found when only extra picks made it wrong", () => {
    expect(describeMultiSelectResult(CORRECT, ["opt-1", "opt-2", "opt-3", "opt-4", "opt-5"])).toBe(
      "You found all 3 answers. 2 of your picks are not answers."
    );
  });

  it("reads correctly with a single answer", () => {
    expect(describeMultiSelectResult(["opt-1"], ["opt-1", "opt-2"])).toBe(
      "You found the answer. 1 of your picks is not an answer."
    );
    expect(describeMultiSelectResult(["opt-1"], ["opt-2"])).toBe(
      "You did not find the answer. 1 of your picks is not an answer."
    );
  });
});
