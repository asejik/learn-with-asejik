// How each option of a choice question is marked once the learner taps Check.
// Course-agnostic: the wording must make sense for any question.

/**
 * right-pick: picked and an answer; wrong-pick: picked but not an answer;
 * missed: an answer not picked, marked only when the answer is shown
 * (second miss or later), so a first retry is still a real try.
 */
export type ChoiceMark = "right-pick" | "wrong-pick" | "missed" | null;

export function markChoice(
  optionId: string,
  correctIds: string[],
  selectedIds: string[],
  revealAnswer = false
): ChoiceMark {
  const isAnswer = correctIds.includes(optionId);
  if (!selectedIds.includes(optionId)) return revealAnswer && isAnswer ? "missed" : null;
  return isAnswer ? "right-pick" : "wrong-pick";
}

/** Label shown inside a marked option, so the mark never relies on colour alone */
export function choiceMarkLabel(mark: Exclude<ChoiceMark, null>, isMultiSelect: boolean): string {
  if (mark === "right-pick") return "Right pick";
  if (mark === "missed") return isMultiSelect ? "Missed: one of the answers" : "The right answer";
  return isMultiSelect ? "Not one of the answers" : "Not the answer";
}

/**
 * One line for a wrong multi-select answer: how many answers were found and how
 * many picks were not answers, e.g. "You found 2 of the 3 answers. 1 of your
 * picks is not an answer." A clause whose count is 0 is left out.
 */
export function describeMultiSelectResult(correctIds: string[], selectedIds: string[]): string {
  const total = correctIds.length;
  const found = selectedIds.filter((id) => correctIds.includes(id)).length;
  const extra = selectedIds.length - found;

  const foundLine =
    found === total
      ? total === 1
        ? "You found the answer."
        : `You found all ${total} answers.`
      : found === 0
        ? total === 1
          ? "You did not find the answer."
          : `You found none of the ${total} answers.`
        : `You found ${found} of the ${total} answers.`;
  const extraLine =
    extra === 0
      ? ""
      : extra === 1
        ? " 1 of your picks is not an answer."
        : ` ${extra} of your picks are not answers.`;
  return foundLine + extraLine;
}
