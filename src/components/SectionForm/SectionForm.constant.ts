// Constants for the SectionForm component.

import type { SectionDraft } from './SectionForm.types';

export const EMPTY_SECTION_DRAFT: SectionDraft = {
  title: '',
  questionType: 'single',
  marks: '1',
  negativeMarks: '0',
  minutes: '',
};

/** The answer types, in the order the select lists them, with their names. */
export const ANSWER_TYPES = ['single', 'multiple'] as const;
export const ANSWER_TYPE_NAMES = {
  single: 'Single correct',
  multiple: 'Multiple correct',
} as const;

/** Marks take two decimals at most. */
export const MARKS_STEP = 0.01;

export const SECTION_TITLE_LABEL = 'Section title';
export const ANSWER_TYPE_LABEL = 'Answer type';
export const MARKS_LABEL = 'Marks per question';
export const NEGATIVE_MARKS_LABEL = 'Negative mark';
export const NEGATIVE_MARKS_HINT = 'Taken off for a wrong answer. 0 for none.';
export const SECTION_MINUTES_LABEL = 'Time limit (minutes)';
export const SECTION_MINUTES_HINT =
  'Optional. Once any section has a limit, learners take the sections in order.';
export const CANCEL_LABEL = 'Cancel';
