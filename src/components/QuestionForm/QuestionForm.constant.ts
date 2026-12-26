// Constants for the QuestionForm component.

/** How many blank options a new question starts with. */
export const NEW_QUESTION_OPTION_COUNT = 4;

/** Options are named A to F, in order. */
export const OPTION_LETTERS = 'ABCDEF';

export const QUESTION_TEXT_LABEL = 'Question';
export const OPTIONS_LEGENDS = {
  single: 'Options: mark the one correct answer',
  multiple: 'Options: mark every correct answer',
} as const;
export const OPTION_LABEL = 'Option';
export const CORRECT_LABEL = 'Correct';
export const REMOVE_OPTION_LABEL = 'Remove';
export const ADD_OPTION_LABEL = 'Add option';
export const EXPLANATION_LABEL = 'Explanation (optional)';
export const EXPLANATION_HINT = 'Learners see it with their result.';
export const SAVE_QUESTION_LABEL = 'Save question';
// Not Cancel: after a question is added the form stays open for the next one.
export const CLOSE_LABEL = 'Close';
export const NO_CORRECT_ERROR = 'Mark the correct option before saving.';
