// Type declarations for the test series page.

import type { TestListItem } from "@/types/testSeries.types";

/** Props for one row in the series' list of tests. */
export interface TestRowProps {
  test: TestListItem;
  /** The series must be bought before any of its tests can be started. */
  isLocked: boolean;
}
