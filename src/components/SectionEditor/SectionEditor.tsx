'use client';

// SectionEditor — one section of a test in the test editor: its settings, its
// questions with the correct options marked, and the forms that change them.
//
// Every change goes through `onApply`, which replaces the editor's test with
// the server's response. While the test is locked the controls the API would
// refuse are disabled: moving or deleting the section, and adding, importing
// or deleting questions. The section title and each question's text,
// explanation, option text and correct markers stay editable.

import { useId, useState } from 'react';

import Button from '@/components/Button/Button';
import QuestionForm from '@/components/QuestionForm/QuestionForm';
import QuestionImport from '@/components/QuestionImport/QuestionImport';
import SectionForm from '@/components/SectionForm/SectionForm';
import { ANSWER_TYPE_NAMES } from '@/components/SectionForm/SectionForm.constant';
import type { AdminTestResult } from '@/hooks/api/useAdminTestSeries.types';
import { formatMarks, formatMinutes } from '@/utils/testFormat';

import styles from './SectionEditor.module.scss';
import {
  ADD_QUESTION_LABEL,
  ANSWER_TYPE_STAT,
  CORRECT_LABEL,
  DELETE_QUESTION_CONFIRM,
  DELETE_QUESTION_LABEL,
  DELETE_SECTION_CONFIRM,
  DELETE_SECTION_LABEL,
  EDIT_QUESTION_LABEL,
  EDIT_SECTION_LABEL,
  EXPLANATION_LABEL,
  IMPORT_QUESTIONS_LABEL,
  MARKS_STAT,
  MOVE_DOWN_LABEL,
  MOVE_UP_LABEL,
  NEGATIVE_MARKS_STAT,
  NO_QUESTIONS_TEXT,
  NO_TIME_LIMIT_TEXT,
  PANEL_ADD,
  PANEL_IMPORT,
  PANEL_SECTION,
  QUESTION_ADDED_MESSAGE,
  QUESTION_DELETED_MESSAGE,
  QUESTION_LABEL,
  QUESTION_SAVED_MESSAGE,
  QUESTIONS_IMPORTED_MESSAGE,
  QUESTIONS_STAT,
  SAVE_SECTION_LABEL,
  SECTION_DELETED_MESSAGE,
  SECTION_LABEL,
  SECTION_MOVED_MESSAGE,
  SECTION_SAVED_MESSAGE,
  TIME_LIMIT_STAT,
} from './SectionEditor.constant';
import type { SectionEditorProps } from './SectionEditor.types';

function SectionEditor({
  section,
  number,
  isLocked,
  isFirst,
  isLast,
  maxMinutes,
  api,
  onApply,
}: SectionEditorProps) {
  const headingId = useId();
  const isBusy = api.isLoading;
  // What is open: a PANEL_* constant, the id of the question being edited, or
  // nothing.
  const [open, setOpen] = useState<string | null>(null);
  // Bumped after each question added, so the add form starts blank again.
  const [addFormKey, setAddFormKey] = useState(0);
  const close = (): void => setOpen(null);

  /** Run a change and, once it succeeds, close the form that made it. */
  const applyAndClose = async (
    request: AdminTestResult,
    doneMessage: string,
  ): Promise<boolean> => {
    const done = await onApply(request, doneMessage);
    if (done) {
      close();
    }
    return done;
  };

  const stats: [label: string, value: string | number][] = [
    [ANSWER_TYPE_STAT, ANSWER_TYPE_NAMES[section.questionType]],
    [MARKS_STAT, formatMarks(section.marks)],
    [NEGATIVE_MARKS_STAT, formatMarks(section.negativeMarks)],
    [
      TIME_LIMIT_STAT,
      section.timeLimitSeconds === null
        ? NO_TIME_LIMIT_TEXT
        : formatMinutes(section.timeLimitSeconds),
    ],
    [QUESTIONS_STAT, section.questions.length],
  ];

  return (
    <section className={styles.card} aria-labelledby={headingId}>
      <div className={styles.header}>
        <div className={styles.headerText}>
          <p className={styles.label}>{`${SECTION_LABEL} ${number}`}</p>
          <h3 id={headingId} className={styles.title}>
            {section.title}
          </h3>
        </div>
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            disabled={isBusy}
            onClick={() => setOpen(PANEL_SECTION)}
          >
            {EDIT_SECTION_LABEL}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={isBusy || isLocked || isFirst}
            onClick={() =>
              onApply(
                api.updateSection(section.id, { move: 'up' }),
                SECTION_MOVED_MESSAGE,
              )
            }
          >
            {MOVE_UP_LABEL}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={isBusy || isLocked || isLast}
            onClick={() =>
              onApply(
                api.updateSection(section.id, { move: 'down' }),
                SECTION_MOVED_MESSAGE,
              )
            }
          >
            {MOVE_DOWN_LABEL}
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={isBusy || isLocked}
            onClick={() => {
              if (window.confirm(DELETE_SECTION_CONFIRM)) {
                void onApply(
                  api.deleteSection(section.id),
                  SECTION_DELETED_MESSAGE,
                );
              }
            }}
          >
            {DELETE_SECTION_LABEL}
          </Button>
        </div>
      </div>

      {open === PANEL_SECTION ? (
        <SectionForm
          section={section}
          isLocked={isLocked}
          isBusy={isBusy}
          maxMinutes={maxMinutes}
          submitLabel={SAVE_SECTION_LABEL}
          onSubmit={(input) =>
            applyAndClose(
              // A locked test refuses the structure fields, even unchanged ones.
              api.updateSection(
                section.id,
                isLocked ? { title: input.title } : input,
              ),
              SECTION_SAVED_MESSAGE,
            )
          }
          onCancel={close}
        />
      ) : (
        <dl className={styles.stats}>
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}

      {section.questions.length === 0 ? (
        <p className={styles.muted}>{NO_QUESTIONS_TEXT}</p>
      ) : (
        <ol className={styles.questions}>
          {section.questions.map((question, index) => {
            const name = `${QUESTION_LABEL} ${index + 1}`;
            return (
              <li key={question.id} className={styles.question}>
                {open === question.id ? (
                  <QuestionForm
                    questionType={section.questionType}
                    question={question}
                    isLocked={isLocked}
                    isBusy={isBusy}
                    onSubmit={(input) =>
                      applyAndClose(
                        api.updateQuestion(question.id, input),
                        QUESTION_SAVED_MESSAGE,
                      )
                    }
                    onCancel={close}
                  />
                ) : (
                  <>
                    <p className={styles.label}>{name}</p>
                    <p className={styles.typed}>{question.text}</p>
                    <ol className={styles.options}>
                      {question.options.map((option) => (
                        <li
                          key={option.id}
                          className={option.isCorrect ? styles.correct : undefined}
                        >
                          <span className={styles.typed}>{option.text}</span>
                          {option.isCorrect && (
                            <span className={styles.correctTag}>{CORRECT_LABEL}</span>
                          )}
                        </li>
                      ))}
                    </ol>
                    {question.explanation && (
                      <p className={styles.explanation}>
                        <span className={styles.label}>{EXPLANATION_LABEL}</span>{' '}
                        {question.explanation}
                      </p>
                    )}
                    <div className={styles.actions}>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isBusy}
                        aria-label={`${EDIT_QUESTION_LABEL}: ${name}`}
                        onClick={() => setOpen(question.id)}
                      >
                        {EDIT_QUESTION_LABEL}
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        disabled={isBusy || isLocked}
                        aria-label={`${DELETE_QUESTION_LABEL}: ${name}`}
                        onClick={() => {
                          if (window.confirm(DELETE_QUESTION_CONFIRM)) {
                            void onApply(
                              api.deleteQuestion(question.id),
                              QUESTION_DELETED_MESSAGE,
                            );
                          }
                        }}
                      >
                        {DELETE_QUESTION_LABEL}
                      </Button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {open === PANEL_ADD && (
        <QuestionForm
          key={addFormKey}
          questionType={section.questionType}
          isLocked={isLocked}
          isBusy={isBusy}
          onSubmit={async (input) => {
            const added = await onApply(
              api.createQuestion(section.id, input),
              QUESTION_ADDED_MESSAGE,
            );
            if (added) {
              setAddFormKey((key) => key + 1);
            }
            return added;
          }}
          onCancel={close}
        />
      )}
      {open === PANEL_IMPORT && (
        <QuestionImport
          questionType={section.questionType}
          isBusy={isBusy}
          onImport={(questions) =>
            applyAndClose(
              api.importQuestions(section.id, questions),
              QUESTIONS_IMPORTED_MESSAGE,
            )
          }
          onCancel={close}
        />
      )}
      {open !== PANEL_ADD && open !== PANEL_IMPORT && (
        <div className={styles.actions}>
          <Button
            variant="secondary"
            disabled={isBusy || isLocked}
            onClick={() => setOpen(PANEL_ADD)}
          >
            {ADD_QUESTION_LABEL}
          </Button>
          <Button
            variant="secondary"
            disabled={isBusy || isLocked}
            onClick={() => setOpen(PANEL_IMPORT)}
          >
            {IMPORT_QUESTIONS_LABEL}
          </Button>
        </div>
      )}
    </section>
  );
}

export default SectionEditor;
