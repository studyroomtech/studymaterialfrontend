import { describe, expect, it } from 'vitest';

import type { QuestionType } from '@/types/testSeries.types';

import { parseDelimited, rowsToQuestions } from './csv';
import { CSV_HEADER_LINE, CSV_MESSAGES } from './csv.constant';

describe('parseDelimited', () => {
  it('keeps a comma inside quotes in one cell', () => {
    expect(parseDelimited('question,option1\n"Red, green or blue?",Red')).toEqual([
      ['question', 'option1'],
      ['Red, green or blue?', 'Red'],
    ]);
  });

  it('keeps a line break inside a quoted cell', () => {
    expect(parseDelimited('a,b\r\n"line one\r\nline two",x\r\n')).toEqual([
      ['a', 'b'],
      ['line one\nline two', 'x'],
    ]);
  });

  it('reads doubled quotes as one quote', () => {
    expect(parseDelimited('"She said ""hi""",b')).toEqual([['She said "hi"', 'b']]);
  });

  it('splits a spreadsheet paste on tabs and leaves its commas alone', () => {
    expect(parseDelimited('question\toption1\nDelhi, or Mumbai?\tDelhi\n')).toEqual([
      ['question', 'option1'],
      ['Delhi, or Mumbai?', 'Delhi'],
    ]);
  });
});

describe('rowsToQuestions', () => {
  const read = (lines: string[], questionType: QuestionType = 'single') =>
    rowsToQuestions(parseDelimited([CSV_HEADER_LINE, ...lines].join('\n')), questionType);

  it('builds a question, skipping blank options', () => {
    const { errors, rows } = read(['2 + 2?,3,4,,,,,2,Basic sum']);
    expect(errors).toEqual([]);
    expect(rows).toEqual([
      {
        rowNumber: 1,
        errors: [],
        question: {
          text: '2 + 2?',
          explanation: 'Basic sum',
          options: [
            { text: '3', isCorrect: false },
            { text: '4', isCorrect: true },
          ],
        },
      },
    ]);
  });

  it('finds columns by name in any order and case, and takes letters', () => {
    const preview = rowsToQuestions(
      parseDelimited('Correct\tOPTION2\tOption1\tQuestion\nb\tNo\tYes\tIs it?'),
      'single',
    );
    expect(preview.rows[0].errors).toEqual([]);
    expect(preview.rows[0].question.options).toEqual([
      { text: 'Yes', isCorrect: false },
      { text: 'No', isCorrect: true },
    ]);
  });

  it('reports a bad correct column', () => {
    const { rows } = read(['Q1,a,b,,,,,x,', 'Q2,a,b,,,,,3,', 'Q3,a,b,,,,,,']);
    expect(rows.map((row) => row.errors)).toEqual([
      [CSV_MESSAGES.badCorrect('x')],
      [CSV_MESSAGES.blankCorrect(3)],
      [CSV_MESSAGES.noCorrect],
    ]);
  });

  it('refuses two correct options in a single-correct section only', () => {
    expect(read(['Q,a,b,c,,,,1;3,']).rows[0].errors).toEqual([CSV_MESSAGES.manyCorrect]);

    const multiple = read(['Q,a,b,c,,,,1;3,'], 'multiple').rows[0];
    expect(multiple.errors).toEqual([]);
    expect(multiple.question.options.map((option) => option.isCorrect)).toEqual([
      true,
      false,
      true,
    ]);
  });

  it('reports a missing header column and a row with too little in it', () => {
    expect(rowsToQuestions(parseDelimited('question,option1,option2\nQ,a,b'), 'single')).toEqual({
      errors: [CSV_MESSAGES.missingColumn('correct')],
      rows: [],
    });
    expect(read([',only one,,,,,,1,']).rows[0].errors).toEqual([
      CSV_MESSAGES.noQuestion,
      CSV_MESSAGES.tooFewOptions,
    ]);
  });

  it('refuses more than 200 rows', () => {
    const lines = Array.from({ length: 201 }, (_, index) => `Q${index},a,b,,,,,1,`);
    expect(read(lines).errors).toEqual([CSV_MESSAGES.tooManyRows(201)]);
  });
});
