// Constants for the QuestionImport component.

export const IMPORT_INTRO =
  'Paste rows copied from a spreadsheet, or choose a .csv file. The first row must be the header below, one name per column. Leave the option columns you do not need blank.';
export const HEADER_LABEL = 'Header row';
export const COPY_HEADER_LABEL = 'Copy as a spreadsheet row';
export const COPIED_HEADER_LABEL = 'Copied';
export const CORRECT_HINTS = {
  single:
    'The correct column takes the number of the correct option, such as 2. Letters work too: B.',
  multiple:
    'The correct column takes the numbers of the correct options, such as 2 or 1;3. Letters work too: A;C.',
} as const;

export const PASTE_LABEL = 'Paste the rows here';
export const FILE_LABEL = 'Or choose a .csv file';
export const FILE_HINT =
  'Save the file as CSV UTF-8, so text in any script reads correctly.';
export const CSV_ACCEPT = '.csv,text/csv';

export const PREVIEW_LABEL = 'Preview of the rows';
export const ROWS_READ_LABEL = 'Rows read';
export const ROWS_TO_FIX_LABEL = 'Rows to fix';
export const ROW_HEADING = 'Row';
export const QUESTION_HEADING = 'Question';
export const OPTIONS_HEADING = 'Options';
export const STATUS_HEADING = 'Status';
export const ROW_READY_LABEL = 'Ready';
export const CORRECT_LABEL = 'Correct';
export const EXPLANATION_LABEL = 'Explanation';
export const NO_ROWS_TEXT = 'There are no question rows under the header.';

export const CANCEL_LABEL = 'Cancel';
export const importLabel = (count: number): string => {
  if (count === 0) {
    return 'Import questions';
  }
  return count === 1 ? 'Import 1 question' : `Import ${count} questions`;
};
