// Types for the QuestionForm component.

import type {
  AdminQuestion,
  QuestionInput,
  QuestionType,
} from '@/types/testSeries.types';

export interface QuestionFormProps {
  /** The section's answer type: one correct option, or one or more. */
  questionType: QuestionType;
  /** The question being edited. Leave out to add one. */
  question?: AdminQuestion;
  /** The test's structure is fixed: options cannot be added or removed. */
  isLocked: boolean;
  isBusy: boolean;
  /**
   * Resolves true when the question was saved. An option the question already
   * had carries its `id`, so the same value serves as a `QuestionPatch`.
   */
  onSubmit: (input: QuestionInput) => Promise<boolean>;
  onCancel: () => void;
}
