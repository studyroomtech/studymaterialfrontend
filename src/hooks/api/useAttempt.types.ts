// Types for the test attempt hooks (`useAttempt.ts`).

import type { AttemptState } from '@/types/testSeries.types';
import type { HttpError } from '@/utils/http.types';

/** The server's time left, and when the browser received it. */
export interface ClockReading {
  /** `performance.now()` at the moment the response arrived. */
  receivedAt: number;
  /** Test time left at that moment, in seconds. */
  remainingSeconds: number;
  /** Time left in the open section at that moment; null when it has no limit. */
  sectionRemainingSeconds: number | null;
}

export interface UseAttemptResult {
  /** The attempt on screen; null until `start` succeeds. */
  attempt: AttemptState | null;
  /** The latest clock from the server. Count down from it; never from a counter. */
  clock: ClockReading | null;
  /** True while `start` is in flight. */
  isStarting: boolean;
  /** True while a section submit or End test is in flight. */
  isSubmitting: boolean;
  /** The last failed start, reload, section submit or End test. */
  error: HttpError | null;
  /** The last failed answer save. Cleared by the next save. */
  saveError: HttpError | null;
  /** Start or resume the attempt. Resolves to whether it loaded. */
  start: () => Promise<boolean>;
  /** Show the answer at once and save it. An empty list clears the answer. */
  saveResponse: (questionId: string, selectedOptionIds: string[]) => void;
  /** Fixed-order tests: close the open section and load the next one. */
  submitSection: () => Promise<void>;
  /** End the test. The attempt then reads `completed`. */
  endTest: () => Promise<void>;
  /** Save and exit: tell the server the learner is leaving and stop the heartbeat. */
  leave: () => Promise<void>;
}
