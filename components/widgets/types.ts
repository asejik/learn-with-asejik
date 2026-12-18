export interface PracticeSummary {
  right: number;
  total: number;
}

export interface BaseWidgetProps<T> {
  screenId: string;
  data: T;
  glossary?: Array<{ term: string; definition: string }>;
  onOpenGlossary?: (term: string) => void;
  onSubmitAnswer: (result: {
    isCorrect: boolean;
    explanation: string;
    bonusFact?: string;
    /** For a screen with several steps: how many were right, shown as a summary */
    summary?: PracticeSummary;
    /** One line on what this answer got right and wrong, shown above the explanation */
    detail?: string;
  }) => void;
  isAnswered: boolean;
  /** Set after a wrong answer on the second try or later: show the right answer */
  revealAnswer?: boolean;
  onContinue?: () => void;
}

/** For widgets with nothing to get right or wrong (e.g. exploring a diagram) */
/** heading: the blue panel's title for this kind of screen, e.g. "All parts explored" */
export type ExploredHandler = (result: { heading: string; explanation: string; bonusFact?: string }) => void;

/**
 * For widgets with several steps on one screen (a card deck): shows feedback
 * for one step without finishing the screen. `onContinue` runs when the
 * learner taps the panel's button.
 */
export type CardFeedbackHandler = (result: {
  isCorrect: boolean;
  explanation: string;
  bonusFact?: string;
  continueLabel: string;
  onContinue: () => void;
}) => void;

/** What the player gives every widget; a widget uses only the props it needs */
export type WidgetProps<T> = BaseWidgetProps<T> & {
  onExplored: ExploredHandler;
  onCardFeedback: CardFeedbackHandler;
};
