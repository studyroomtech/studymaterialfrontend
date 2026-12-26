// Types for the SectionForm component.

import type {
  AdminSection,
  QuestionType,
  SectionInput,
} from '@/types/testSeries.types';

/** What the form holds while it is typed. A blank `minutes` is no time limit. */
export interface SectionDraft {
  title: string;
  questionType: QuestionType;
  marks: string;
  negativeMarks: string;
  minutes: string;
}

export interface SectionFormProps {
  /** The section being edited. Leave out for the add-section form, which clears after a save. */
  section?: AdminSection;
  /** The test's structure is fixed: only the title can change. */
  isLocked: boolean;
  isBusy: boolean;
  /** The test's total time in minutes: the most a section's limit can be. */
  maxMinutes: number;
  submitLabel: string;
  /** Resolves true when the section was saved. */
  onSubmit: (input: SectionInput) => Promise<boolean>;
  /** Adds a Cancel button when given. */
  onCancel?: () => void;
}
