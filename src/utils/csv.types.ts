// Types for the question import parser (`csv.ts`).

import type { QuestionInput } from '@/types/testSeries.types';

/** One row under the header, as read. */
export interface ImportRow {
  /** 1 for the first row under the header. Blank rows are not counted. */
  rowNumber: number;
  /** The question the row describes. Present even when the row has errors, for the preview. */
  question: QuestionInput;
  /** Why the row cannot be imported. Empty when the row is good. */
  errors: string[];
}

export interface ImportPreview {
  /** Problems with the paste as a whole: a missing column, too many rows. */
  errors: string[];
  rows: ImportRow[];
}
