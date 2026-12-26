// Types for the TestResult component.

import type { AttemptResult } from "@/types/testSeries.types";

export interface TestResultProps {
  /** A completed attempt, from `GET /api/tests/:id/attempt/result`. */
  result: AttemptResult;
}
