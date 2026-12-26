// Constants for the SectionEditor component.

// What can be open inside a section. A question being edited is open under its
// own id instead, so only one thing is open at a time.
export const PANEL_SECTION = 'section';
export const PANEL_ADD = 'add';
export const PANEL_IMPORT = 'import';

export const SECTION_LABEL = 'Section';
export const EDIT_SECTION_LABEL = 'Edit section';
export const SAVE_SECTION_LABEL = 'Save section';
export const MOVE_UP_LABEL = 'Move up';
export const MOVE_DOWN_LABEL = 'Move down';
export const DELETE_SECTION_LABEL = 'Delete section';

/** The labels of the figures under the section title. */
export const ANSWER_TYPE_STAT = 'Answers';
export const MARKS_STAT = 'Marks each';
export const NEGATIVE_MARKS_STAT = 'Negative';
export const TIME_LIMIT_STAT = 'Time limit';
export const NO_TIME_LIMIT_TEXT = 'None';
export const QUESTIONS_STAT = 'Questions';

export const NO_QUESTIONS_TEXT =
  'No questions yet. Add one, or import several at once.';
export const QUESTION_LABEL = 'Question';
export const CORRECT_LABEL = 'Correct';
export const EXPLANATION_LABEL = 'Explanation';
export const EDIT_QUESTION_LABEL = 'Edit';
export const DELETE_QUESTION_LABEL = 'Delete';
export const ADD_QUESTION_LABEL = 'Add question';
export const IMPORT_QUESTIONS_LABEL = 'Import questions';

/** Asked before a delete. */
export const DELETE_SECTION_CONFIRM =
  'Delete this section and its questions? This cannot be undone.';
export const DELETE_QUESTION_CONFIRM =
  'Delete this question? This cannot be undone.';

/** Shown after an action succeeds. */
export const SECTION_SAVED_MESSAGE = 'Section saved.';
export const SECTION_MOVED_MESSAGE = 'Section moved.';
export const SECTION_DELETED_MESSAGE = 'Section deleted.';
export const QUESTION_ADDED_MESSAGE = 'Question added.';
export const QUESTION_SAVED_MESSAGE = 'Question saved.';
export const QUESTION_DELETED_MESSAGE = 'Question deleted.';
export const QUESTIONS_IMPORTED_MESSAGE = 'Questions imported.';
