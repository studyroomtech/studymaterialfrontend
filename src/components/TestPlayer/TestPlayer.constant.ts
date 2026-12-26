// Constant values for the TestPlayer component.

import type { SectionState } from "@/types/testSeries.types";

// How often a countdown repaints. Shorter than a second so no second is skipped.
export const COUNTDOWN_REFRESH_MS = 250;

export const TOTAL_TIMER_LABEL = "Time left";
export const SECTION_TIMER_LABEL = "Section time";

export const SECTIONS_NAV_LABEL = "Sections";
export const SECTION_STATE_LABELS: Record<SectionState, string> = {
  open: "Open",
  locked: "Locked",
  upcoming: "Upcoming",
};
export const LOADING_SECTION_LABEL = "Loading the section…";

export const QUESTION_LABEL = "Question";
export const OF_LABEL = "of";
export const ANSWERED_COUNT_LABEL = "answered";
export const MARKS_CORRECT_LABEL = "Correct";
export const MARKS_WRONG_LABEL = "Wrong";
export const SINGLE_HINT = "Choose one option.";
export const MULTIPLE_HINT = "Choose every option that is correct.";
export const CLEAR_LABEL = "Clear answer";

export const GRID_LABEL = "Questions in this section";
export const ANSWERED_LABEL = "Answered";
export const UNANSWERED_LABEL = "Not answered";
export const CURRENT_LABEL = "Current";

export const PREVIOUS_LABEL = "Previous";
export const NEXT_LABEL = "Next";
export const SAVE_AND_EXIT_LABEL = "Save and exit";
export const SUBMIT_SECTION_LABEL = "Submit section";
export const END_TEST_LABEL = "End test";

export const SAVE_FAILED_PREFIX = "Your answer was not saved.";
export const ACTION_FAILED_PREFIX = "That did not go through.";

export const CONFIRM_TITLE_ID = "test-player-confirm-title";
export const CONFIRM_TEXT_ID = "test-player-confirm-text";
export const SUBMIT_SECTION_TITLE = "Submit this section?";
export const SUBMIT_SECTION_MESSAGE =
  "The section will be locked. You cannot reopen it or change its answers.";
export const END_TEST_TITLE = "End the test?";
export const END_TEST_MESSAGE =
  "Your answers will be marked and the result will open. You cannot change them after this.";
export const UNANSWERED_ONE = "question is not answered yet.";
export const UNANSWERED_MANY = "questions are not answered yet.";
export const CONFIRM_BACK_LABEL = "Go back";

export const COVER_TITLE_ID = "test-player-cover-title";
export const COVER_TEXT_ID = "test-player-cover-text";
export const COVER_TITLE = "Questions hidden";
export const COVER_MESSAGE =
  "You left full screen or switched away from this tab, so the questions are hidden. The clock is still running.";
export const COVER_ACTION_LABEL = "Return to full screen";
