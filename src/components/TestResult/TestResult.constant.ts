// Constant values for the TestResult component.

import type { QuestionOutcome } from "@/types/testSeries.types";

export const RESULT_LABEL = "Result";
export const SCORE_LABEL = "Score";
export const OUT_OF_LABEL = "out of";
export const CORRECT_COUNT_LABEL = "Correct";
export const WRONG_COUNT_LABEL = "Wrong";
export const BLANK_COUNT_LABEL = "Not answered";
export const TIME_SPENT_LABEL = "Time spent";

export const SECTIONS_HEADING = "Sections";
export const SECTION_COLUMN = "Section";
export const SCORE_COLUMN = "Score";

export const QUESTION_LABEL = "Question";
export const MARKS_LABEL = "marks";
/** The verdict on a question, always shown as text. */
export const OUTCOME_LABELS: Record<QuestionOutcome, string> = {
  correct: "Correct",
  wrong: "Wrong",
  blank: "Not answered",
};
/** Tags on an option. */
export const CORRECT_TAG = "Correct";
export const YOUR_ANSWER_TAG = "Your answer";
export const EXPLANATION_HEADING = "Explanation";
