// Constant values for the test page (start screen and player).

export const HOME_HREF = "/";
export const ACCOUNT_HREF = "/account";
/** Route of a test series; the series id is appended. */
export const SERIES_ROUTE = "/test-series";
/** Route of a test; the test id is appended. Its result page adds the segment. */
export const TEST_ROUTE = "/tests";
export const RESULT_SEGMENT = "result";

export const LOADING_LABEL = "Loading the test…";
export const LOAD_ERROR_TITLE = "Test unavailable";
export const LOAD_ERROR_MESSAGE =
  "The test could not be loaded. Please try again.";

export const TIME_LABEL = "Time";
export const QUESTIONS_LABEL = "Questions";
export const MARKS_LABEL = "Marks";

export const SECTIONS_HEADING = "Sections";
export const SECTION_COLUMN = "Section";
export const CORRECT_COLUMN = "Correct";
export const WRONG_COLUMN = "Wrong";
export const NO_LIMIT_LABEL = "No limit";
export const MARKS_NOTE =
  "Correct and Wrong are the marks for one question.";

export const RULES_HEADING = "Before you start";
/** Shown only for a fixed-order test. */
export const RULE_SEQUENTIAL =
  "Sections run in order. Once a section is finished it is locked and cannot be reopened.";
export const RULES = [
  "The test runs in full screen. If you leave full screen or switch tabs, the questions are hidden until you return, and the clock keeps running.",
  "Save and exit keeps your answers and the time you have left, so you can resume later.",
  "The result opens when the test is complete: when the time is up, or when you end the test.",
] as const;

export const SIGN_IN_MESSAGE = "Sign in to take this test.";
export const SIGN_IN_LABEL = "Sign in";
export const LOCKED_MESSAGE =
  "This test belongs to a paid series. Buy the series to take it.";
export const LOCKED_LABEL = "View the series";
export const START_LABEL = "Start test";
export const RESUME_LABEL = "Resume test";
export const TIME_LEFT_LABEL = "Time left";
export const COMPLETED_MESSAGE = "You have completed this test.";
export const VIEW_RESULT_LABEL = "View result";
export const START_ERROR_TITLE = "The test could not be started";

export const LEAVING_LABEL = "Saving your test…";
export const COMPLETED_LABEL = "Opening your result…";
