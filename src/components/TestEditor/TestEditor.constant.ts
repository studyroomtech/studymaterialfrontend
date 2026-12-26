// Constants for the TestEditor component: its copy.

export const BACK_LABEL = 'Back to test series';
export const LOAD_ERROR_TITLE = 'Could not load the test';
export const RETRY_LABEL = 'Try again';

/** Status tags and the labels of the figures under the title. */
export const PUBLISHED_LABEL = 'Published';
export const DRAFT_LABEL = 'Draft';
export const TIME_STAT = 'Total time';
export const QUESTIONS_STAT = 'Questions';
export const MARKS_STAT = 'Total marks';
export const ATTEMPTS_STAT = 'Attempts';

/** The details form. */
export const EDIT_DETAILS_LABEL = 'Edit details';
export const TITLE_LABEL = 'Title';
export const DESCRIPTION_LABEL = 'Description';
export const MINUTES_LABEL = 'Total time (minutes)';
export const MINUTES_LOCKED_HINT = 'The time cannot change while the test is locked.';
export const SAVE_LABEL = 'Save';
export const CANCEL_LABEL = 'Cancel';

export const PUBLISH_LABEL = 'Publish test';
export const UNPUBLISH_LABEL = 'Unpublish test';

/** The lock banner. Which one shows depends on whether anyone has started the test. */
export const LOCKED_BY_ATTEMPTS_TEXT =
  'Learners have started this test, so its structure is fixed. Text, explanations and answer keys can still be corrected. Changing an answer key re-scores the attempts already completed.';
export const LOCKED_BY_PUBLISH_TEXT =
  'This test is published. Unpublish it to change its structure: sections, questions, options, marks and time limits. Text, explanations and answer keys can be corrected without unpublishing.';

export const SECTIONS_TITLE = 'Sections';
export const SECTIONS_EMPTY_TITLE = 'No sections yet';
export const SECTIONS_EMPTY_MESSAGE =
  'Add the first section below. A test can be published once every section has questions.';
export const ADD_SECTION_TITLE = 'Add a section';
export const ADD_SECTION_LABEL = 'Add section';

/** Shown after an action succeeds. */
export const DETAILS_SAVED_MESSAGE = 'Test details saved.';
export const TEST_PUBLISHED_MESSAGE = 'Test published.';
export const TEST_UNPUBLISHED_MESSAGE = 'Test unpublished.';
export const SECTION_ADDED_MESSAGE = 'Section added.';
