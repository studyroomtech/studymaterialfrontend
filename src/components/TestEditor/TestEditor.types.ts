// Types for the TestEditor component.

import type { AdminTestResult } from '@/hooks/api/useAdminTestSeries.types';

export interface TestEditorProps {
  /** The id of the test to edit, from the route. */
  testId: string;
}

/** What the details form holds while it is typed. */
export interface TestDetailsDraft {
  title: string;
  description: string;
  minutes: string;
}

/**
 * Runs a change inside the test. On success the editor replaces its test with
 * the response and shows `doneMessage`; on failure it shows the server's
 * reason. Resolves true on success.
 */
export type ApplyTestChange = (
  request: AdminTestResult,
  doneMessage: string,
) => Promise<boolean>;
