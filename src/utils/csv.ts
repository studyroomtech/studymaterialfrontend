// Question import parser: turns pasted spreadsheet rows or a .csv file into
// the questions the import route takes. Pure functions, no DOM.

import { TEST_SERIES_LIMITS as LIMITS } from '@/hooks/api/testSeries.constant';
import type { QuestionType } from '@/types/testSeries.types';

import {
  CSV_CORRECT_COLUMN,
  CSV_EXPLANATION_COLUMN,
  CSV_MESSAGES,
  CSV_OPTION_COLUMNS,
  CSV_QUESTION_COLUMN,
  CSV_REQUIRED_COLUMNS,
} from './csv.constant';
import type { ImportPreview } from './csv.types';

/**
 * Split delimited text into rows of cells.
 *
 * The delimiter is a tab when the first line has one (a paste from a
 * spreadsheet), otherwise a comma. A cell that starts with a double quote runs
 * to its closing quote and may hold delimiters, line breaks and doubled quotes
 * (`""` reads as `"`). Rows whose cells are all blank are dropped, which covers
 * a trailing newline.
 */
export function parseDelimited(text: string): string[][] {
  // Drop the byte order mark spreadsheets put at the start of a .csv file.
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const delimiter = source.split('\n', 1)[0].includes('\t') ? '\t' : ',';

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  const endRow = (): void => {
    row.push(cell);
    if (row.some((value) => value.trim() !== '')) {
      rows.push(row);
    }
    row = [];
    cell = '';
  };

  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (inQuotes) {
      if (char !== '"') {
        cell += char;
      } else if (source[index + 1] === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = false;
      }
    } else if (char === '"' && cell === '') {
      inQuotes = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (char === '\n') {
      endRow();
    } else {
      cell += char;
    }
  }
  endRow();

  return rows;
}

/** "2" or "B" is option 2. Anything else is not an option number. */
function optionNumber(value: string): number | null {
  const index =
    value.length === 1
      ? Math.max('123456'.indexOf(value), 'ABCDEF'.indexOf(value.toUpperCase()))
      : -1;
  return index === -1 ? null : index + 1;
}

/**
 * Turn parsed rows into questions for a section of the given answer type.
 *
 * The first row is the header; columns are found by name, in any order and any
 * letter case. Blank option cells are skipped. The `correct` cell holds option
 * numbers (`2`, `1;3`) or letters (`B`, `A|C`). Every row comes back with the
 * reasons it cannot be imported, if any.
 */
export function rowsToQuestions(
  rows: string[][],
  questionType: QuestionType,
): ImportPreview {
  const [header = [], ...dataRows] = rows;
  const columns = header.map((name) => name.trim().toLowerCase());

  const errors = CSV_REQUIRED_COLUMNS.filter(
    (name) => !columns.includes(name),
  ).map(CSV_MESSAGES.missingColumn);
  if (errors.length > 0) {
    return { errors, rows: [] };
  }
  if (dataRows.length > LIMITS.importRowsMax) {
    errors.push(CSV_MESSAGES.tooManyRows(dataRows.length));
  }

  return {
    errors,
    rows: dataRows.map((row, rowIndex) => {
      // A column the header lacks, or a short row, reads as a blank cell.
      const cell = (name: string): string =>
        (row[columns.indexOf(name)] ?? '').trim();
      const rowErrors: string[] = [];

      const text = cell(CSV_QUESTION_COLUMN);
      if (text === '') {
        rowErrors.push(CSV_MESSAGES.noQuestion);
      }
      if (text.length > LIMITS.questionTextMax) {
        rowErrors.push(CSV_MESSAGES.questionTooLong);
      }

      // optionTexts[n - 1] is the cell of column optionN, '' when blank.
      const optionTexts = CSV_OPTION_COLUMNS.map(cell);
      optionTexts.forEach((optionText, optionIndex) => {
        if (optionText.length > LIMITS.optionTextMax) {
          rowErrors.push(CSV_MESSAGES.optionTooLong(optionIndex + 1));
        }
      });
      if (optionTexts.filter(Boolean).length < LIMITS.optionsMin) {
        rowErrors.push(CSV_MESSAGES.tooFewOptions);
      }

      const correct = new Set<number>();
      const values = cell(CSV_CORRECT_COLUMN).split(/[;|,\s]+/).filter(Boolean);
      if (values.length === 0) {
        rowErrors.push(CSV_MESSAGES.noCorrect);
      }
      for (const value of values) {
        const number = optionNumber(value);
        if (number === null) {
          rowErrors.push(CSV_MESSAGES.badCorrect(value));
        } else if (optionTexts[number - 1] === '') {
          rowErrors.push(CSV_MESSAGES.blankCorrect(number));
        } else {
          correct.add(number);
        }
      }
      if (questionType === 'single' && correct.size > 1) {
        rowErrors.push(CSV_MESSAGES.manyCorrect);
      }

      const explanation = cell(CSV_EXPLANATION_COLUMN);
      if (explanation.length > LIMITS.explanationMax) {
        rowErrors.push(CSV_MESSAGES.explanationTooLong);
      }

      return {
        rowNumber: rowIndex + 1,
        question: {
          text,
          explanation,
          options: optionTexts.flatMap((optionText, optionIndex) =>
            optionText === ''
              ? []
              : [{ text: optionText, isCorrect: correct.has(optionIndex + 1) }],
          ),
        },
        errors: rowErrors,
      };
    }),
  };
}
