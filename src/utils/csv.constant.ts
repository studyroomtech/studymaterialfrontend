// Constants for the question import parser (`csv.ts`): the column names it
// looks for and the messages it reports.

import { TEST_SERIES_LIMITS as LIMITS } from '@/hooks/api/testSeries.constant';

// Column names, matched against the header row ignoring case.
export const CSV_QUESTION_COLUMN = 'question';
export const CSV_OPTION_COLUMNS = [
  'option1',
  'option2',
  'option3',
  'option4',
  'option5',
  'option6',
] as const;
export const CSV_CORRECT_COLUMN = 'correct';
export const CSV_EXPLANATION_COLUMN = 'explanation';

/** Columns an import cannot do without. */
export const CSV_REQUIRED_COLUMNS = [
  CSV_QUESTION_COLUMN,
  CSV_OPTION_COLUMNS[0],
  CSV_OPTION_COLUMNS[1],
  CSV_CORRECT_COLUMN,
] as const;

/** The header row with every column. The import screen shows it to be copied. */
export const CSV_HEADER_LINE = [
  CSV_QUESTION_COLUMN,
  ...CSV_OPTION_COLUMNS,
  CSV_CORRECT_COLUMN,
  CSV_EXPLANATION_COLUMN,
].join(',');

export const CSV_MESSAGES = {
  missingColumn: (name: string): string =>
    `The header row needs a "${name}" column.`,
  tooManyRows: (count: number): string =>
    `An import takes at most ${LIMITS.importRowsMax} rows. This one has ${count}.`,
  noQuestion: 'The question text is missing.',
  questionTooLong: `The question is over ${LIMITS.questionTextMax} characters.`,
  optionTooLong: (optionNumber: number): string =>
    `Option ${optionNumber} is over ${LIMITS.optionTextMax} characters.`,
  tooFewOptions: `A question needs at least ${LIMITS.optionsMin} options.`,
  noCorrect: 'The correct column is empty.',
  badCorrect: (value: string): string =>
    `"${value}" is not an option number. Use 1 to 6, or A to F.`,
  blankCorrect: (optionNumber: number): string =>
    `Option ${optionNumber} is marked correct but is blank.`,
  manyCorrect: 'A single-correct section takes one correct option per question.',
  explanationTooLong: `The explanation is over ${LIMITS.explanationMax} characters.`,
} as const;
