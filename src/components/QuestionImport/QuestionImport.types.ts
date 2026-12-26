// Types for the QuestionImport component.

import type { QuestionInput, QuestionType } from '@/types/testSeries.types';

export interface QuestionImportProps {
  /** The section's answer type: it decides how many correct options a row may mark. */
  questionType: QuestionType;
  isBusy: boolean;
  /** Sends every row. Resolves true when the server took them all. */
  onImport: (questions: QuestionInput[]) => Promise<boolean>;
  onCancel: () => void;
}
