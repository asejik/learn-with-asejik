import type { WidgetType } from "./schema";

/**
 * Whether each screen type asks the learner something (question) or teaches
 * (teaching). The one list: the player's "Practice" label and the "no more than
 * two questions in a row" check both read it. A new screen type missing here is
 * a compile error, so its author has to decide.
 */
export const SCREEN_KIND: { [K in WidgetType]: "question" | "teaching" } = {
  reading: "teaching",
  cloze: "question",
  choice: "question",
  swipeDeck: "question",
  diagramExplorer: "teaching",
  matchPairs: "question",
  conversation: "question",
  scene: "teaching",
  animation: "teaching",
};

export const isQuestionScreen = (type: WidgetType) => SCREEN_KIND[type] === "question";
