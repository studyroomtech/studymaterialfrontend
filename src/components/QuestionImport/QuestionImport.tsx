'use client';

// QuestionImport — adds many questions to a section at once.
//
// The admin pastes rows from a spreadsheet or picks a .csv file, which is read
// here in the browser. `utils/csv` turns the text into questions and says what
// is wrong with each row; the preview shows both. The import button works only
// when every row is good, because the server takes all the rows or none.

import { useId, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';

import Button from '@/components/Button/Button';
import { parseDelimited, rowsToQuestions } from '@/utils/csv';
import { CSV_HEADER_LINE } from '@/utils/csv.constant';

import styles from './QuestionImport.module.scss';
import {
  CANCEL_LABEL,
  COPIED_HEADER_LABEL,
  COPY_HEADER_LABEL,
  CORRECT_HINTS,
  CORRECT_LABEL,
  CSV_ACCEPT,
  EXPLANATION_LABEL,
  FILE_HINT,
  FILE_LABEL,
  HEADER_LABEL,
  IMPORT_INTRO,
  importLabel,
  NO_ROWS_TEXT,
  OPTIONS_HEADING,
  PASTE_LABEL,
  PREVIEW_LABEL,
  QUESTION_HEADING,
  ROW_HEADING,
  ROW_READY_LABEL,
  ROWS_READ_LABEL,
  ROWS_TO_FIX_LABEL,
  STATUS_HEADING,
} from './QuestionImport.constant';
import type { QuestionImportProps } from './QuestionImport.types';

function QuestionImport({
  questionType,
  isBusy,
  onImport,
  onCancel,
}: QuestionImportProps) {
  const fieldId = useId();
  const [text, setText] = useState('');
  const [hasCopied, setHasCopied] = useState(false);

  const preview = useMemo(
    () =>
      text.trim() === ''
        ? null
        : rowsToQuestions(parseDelimited(text), questionType),
    [text, questionType],
  );
  const rows = preview?.rows ?? [];
  const badRowCount = rows.filter((row) => row.errors.length > 0).length;
  const canImport =
    preview !== null &&
    preview.errors.length === 0 &&
    rows.length > 0 &&
    badRowCount === 0;

  // A comma-separated line pasted into a spreadsheet lands in one cell, so the
  // copy is tab-separated: it fills one cell per column.
  const copyHeader = (): void => {
    void navigator.clipboard
      ?.writeText(CSV_HEADER_LINE.replaceAll(',', '\t'))
      .then(
        () => setHasCopied(true),
        () => undefined,
      );
  };

  // Put the file's text in the box, where it can be read and corrected.
  const handleFile = async (event: ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (file) {
      setText(await file.text());
    }
  };

  return (
    <div className={styles.root}>
      <p className={styles.muted}>{IMPORT_INTRO}</p>
      <div className={styles.field}>
        <span className={styles.label}>{HEADER_LABEL}</span>
        <code className={styles.header}>{CSV_HEADER_LINE}</code>
        <div className={styles.actions}>
          <Button variant="secondary" size="sm" onClick={copyHeader}>
            {hasCopied ? COPIED_HEADER_LABEL : COPY_HEADER_LABEL}
          </Button>
        </div>
      </div>
      <p className={styles.muted}>{CORRECT_HINTS[questionType]}</p>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${fieldId}-paste`}>
          {PASTE_LABEL}
        </label>
        <textarea
          id={`${fieldId}-paste`}
          className={styles.textarea}
          rows={6}
          value={text}
          disabled={isBusy}
          spellCheck={false}
          // The form opens in place of the button that was pressed: take the focus.
          autoFocus
          onChange={(event) => setText(event.target.value)}
        />
      </div>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${fieldId}-file`}>
          {FILE_LABEL}
        </label>
        <input
          id={`${fieldId}-file`}
          className={styles.file}
          type="file"
          accept={CSV_ACCEPT}
          disabled={isBusy}
          aria-describedby={`${fieldId}-file-hint`}
          onChange={handleFile}
        />
        <p id={`${fieldId}-file-hint`} className={styles.hint}>
          {FILE_HINT}
        </p>
      </div>

      {preview !== null && (
        <div className={styles.preview} role="status">
          {preview.errors.length > 0 && (
            <ul className={styles.problems}>
              {preview.errors.map((problem, index) => (
                <li key={index}>{problem}</li>
              ))}
            </ul>
          )}
          {preview.errors.length === 0 && rows.length === 0 && (
            <p className={styles.muted}>{NO_ROWS_TEXT}</p>
          )}
          {rows.length > 0 && (
            <dl className={styles.stats}>
              <div>
                <dt>{ROWS_READ_LABEL}</dt>
                <dd>{rows.length}</dd>
              </div>
              <div>
                <dt>{ROWS_TO_FIX_LABEL}</dt>
                <dd>{badRowCount}</dd>
              </div>
            </dl>
          )}
        </div>
      )}

      {rows.length > 0 && (
        // The table scrolls inside this box; the tab stop lets a keyboard reach it.
        <div
          className={styles.tableBox}
          role="region"
          aria-label={PREVIEW_LABEL}
          tabIndex={0}
        >
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{ROW_HEADING}</th>
                <th scope="col">{QUESTION_HEADING}</th>
                <th scope="col">{OPTIONS_HEADING}</th>
                <th scope="col">{STATUS_HEADING}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.rowNumber}
                  className={row.errors.length > 0 ? styles.badRow : undefined}
                >
                  <td>{row.rowNumber}</td>
                  <td>
                    <p className={styles.typed}>{row.question.text}</p>
                    {row.question.explanation && (
                      <p className={styles.explanation}>
                        <span className={styles.label}>{EXPLANATION_LABEL}</span>{' '}
                        {row.question.explanation}
                      </p>
                    )}
                  </td>
                  <td>
                    <ol className={styles.options}>
                      {row.question.options.map((option, index) => (
                        <li key={index} className={styles.typed}>
                          {option.text}
                          {option.isCorrect && (
                            <span className={styles.correctTag}>{CORRECT_LABEL}</span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </td>
                  <td>
                    {row.errors.length === 0 ? (
                      <span className={styles.ready}>{ROW_READY_LABEL}</span>
                    ) : (
                      <ul className={styles.rowProblems}>
                        {row.errors.map((problem, index) => (
                          <li key={index}>{problem}</li>
                        ))}
                      </ul>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className={styles.actions}>
        <Button
          isLoading={isBusy}
          disabled={!canImport}
          onClick={() => onImport(rows.map((row) => row.question))}
        >
          {importLabel(rows.length)}
        </Button>
        <Button variant="ghost" disabled={isBusy} onClick={onCancel}>
          {CANCEL_LABEL}
        </Button>
      </div>
    </div>
  );
}

export default QuestionImport;
