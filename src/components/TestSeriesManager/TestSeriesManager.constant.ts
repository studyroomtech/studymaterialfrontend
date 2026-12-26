// Constants for the TestSeriesManager component: routes, copy and blank forms.

import type { SeriesDraft, TestDraft } from './TestSeriesManager.types';

/** The dashboard tab this component fills. Also the tab's address hash. */
export const TEST_SERIES_TAB_ID = 'test-series';
/** The dashboard with the Test Series tab open. The test editor links back here. */
export const TEST_SERIES_DASHBOARD_HREF = `/admin/dashboard#${TEST_SERIES_TAB_ID}`;
/** A test's editor is at `${ADMIN_TESTS_PATH}/{id}`. */
export const ADMIN_TESTS_PATH = '/admin/tests';

export const EMPTY_SERIES_DRAFT: SeriesDraft = {
  title: '',
  description: '',
  price: '',
};
export const EMPTY_TEST_DRAFT: TestDraft = {
  title: '',
  description: '',
  minutes: '',
};

/** Headings. */
export const MANAGER_TITLE = 'Test series';
export const MANAGER_SUBTITLE =
  'Create a series, set its price, and add the tests learners will take.';
export const NEW_SERIES_TITLE = 'New series';
export const ALL_SERIES_TITLE = 'All series';
export const TESTS_TITLE = 'Tests in this series';
export const ADD_TEST_TITLE = 'Add a test';

/** Field labels and hints. */
export const TITLE_LABEL = 'Title';
export const DESCRIPTION_LABEL = 'Description';
export const PRICE_LABEL = 'Price (INR)';
export const PRICE_HINT = 'Whole rupees. Leave blank or 0 for a free series.';
export const PUBLISH_NOW_LABEL = 'Publish now';
export const TEST_MINUTES_LABEL = 'Total time (minutes)';

/** Buttons and links. */
export const CREATE_SERIES_LABEL = 'Create series';
export const MANAGE_LABEL = 'Manage';
export const CLOSE_LABEL = 'Close';
export const SAVE_LABEL = 'Save';
export const PUBLISH_LABEL = 'Publish';
export const UNPUBLISH_LABEL = 'Unpublish';
export const DELETE_SERIES_LABEL = 'Delete series';
export const ADD_TEST_LABEL = 'Add test';
export const EDIT_TEST_LABEL = 'Edit test';
export const DELETE_TEST_LABEL = 'Delete';

/** Status tags and the labels of the figures on each row. */
export const PUBLISHED_LABEL = 'Published';
export const DRAFT_LABEL = 'Draft';
export const PRICE_STAT = 'Price';
export const TESTS_STAT = 'Tests';
export const TIME_STAT = 'Time';
export const SECTIONS_STAT = 'Sections';
export const QUESTIONS_STAT = 'Questions';
export const MARKS_STAT = 'Marks';
export const ATTEMPTS_STAT = 'Attempts';

/** Empty and error states. */
export const SERIES_EMPTY_TITLE = 'No series yet';
export const SERIES_EMPTY_MESSAGE = 'Create one above to get started.';
export const TESTS_EMPTY_TEXT = 'No tests yet. Add the first one below.';
export const LIST_ERROR_TITLE = 'Could not load the test series';
export const RETRY_LABEL = 'Try again';

/** Asked before a delete. */
export const DELETE_SERIES_CONFIRM =
  'Delete this series and every test in it? This cannot be undone.';
export const DELETE_TEST_CONFIRM =
  'Delete this test with its sections and questions? This cannot be undone.';

/** Shown after an action succeeds. */
export const SERIES_CREATED_MESSAGE = 'Series created. Add its tests below.';
export const SERIES_SAVED_MESSAGE = 'Series saved.';
export const SERIES_PUBLISHED_MESSAGE = 'Series published.';
export const SERIES_UNPUBLISHED_MESSAGE = 'Series unpublished.';
export const SERIES_DELETED_MESSAGE = 'Series deleted.';
export const TEST_ADDED_MESSAGE =
  'Test added. Open it with Edit test to add sections and questions.';
export const TEST_DELETED_MESSAGE = 'Test deleted.';
