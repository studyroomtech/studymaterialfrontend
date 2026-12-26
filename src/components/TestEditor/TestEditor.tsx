'use client';

// TestEditor — the admin editor of one test, at `/admin/tests/{id}`.
//
// Shows the test's details and totals, publishes or unpublishes it, and lists
// its sections (SectionEditor) with a form to add one. Every change inside a
// test returns the whole test, so `apply` replaces the editor's state with the
// response. The totals are always the server's.
//
// `useAdminTestSeries` makes the calls and redirects a visitor who is not an
// admin. Its `error` is the error banner: a publish the server refuses (422)
// lists each reason there.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';

import Button from '@/components/Button/Button';
import EmptyState from '@/components/EmptyState/EmptyState';
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage';
import Input from '@/components/Input/Input';
import LoadingIndicator from '@/components/LoadingIndicator/LoadingIndicator';
import SectionEditor from '@/components/SectionEditor/SectionEditor';
import SectionForm from '@/components/SectionForm/SectionForm';
import { TEST_SERIES_DASHBOARD_HREF } from '@/components/TestSeriesManager/TestSeriesManager.constant';
import {
  SECONDS_PER_MINUTE,
  TEST_SERIES_LIMITS as LIMITS,
} from '@/hooks/api/testSeries.constant';
import { useAdminTestSeries } from '@/hooks/api/useAdminTestSeries';
import type { AdminTestDetail } from '@/types/testSeries.types';
import { formatMarks, formatMinutes } from '@/utils/testFormat';

import styles from './TestEditor.module.scss';
import {
  ADD_SECTION_LABEL,
  ADD_SECTION_TITLE,
  ATTEMPTS_STAT,
  BACK_LABEL,
  CANCEL_LABEL,
  DESCRIPTION_LABEL,
  DETAILS_SAVED_MESSAGE,
  DRAFT_LABEL,
  EDIT_DETAILS_LABEL,
  LOAD_ERROR_TITLE,
  LOCKED_BY_ATTEMPTS_TEXT,
  LOCKED_BY_PUBLISH_TEXT,
  MARKS_STAT,
  MINUTES_LABEL,
  MINUTES_LOCKED_HINT,
  PUBLISH_LABEL,
  PUBLISHED_LABEL,
  QUESTIONS_STAT,
  RETRY_LABEL,
  SAVE_LABEL,
  SECTION_ADDED_MESSAGE,
  SECTIONS_EMPTY_MESSAGE,
  SECTIONS_EMPTY_TITLE,
  SECTIONS_TITLE,
  TEST_PUBLISHED_MESSAGE,
  TEST_UNPUBLISHED_MESSAGE,
  TIME_STAT,
  TITLE_LABEL,
  UNPUBLISH_LABEL,
} from './TestEditor.constant';
import type {
  ApplyTestChange,
  TestDetailsDraft,
  TestEditorProps,
} from './TestEditor.types';

const byOrder = (a: { orderIndex: number }, b: { orderIndex: number }): number =>
  a.orderIndex - b.orderIndex;

/**
 * Sort a test's sections, questions and options by their `orderIndex`. The
 * contract carries the index but does not promise the lists arrive sorted.
 */
const inOrder = (test: AdminTestDetail): AdminTestDetail => ({
  ...test,
  sections: [...test.sections].sort(byOrder).map((section) => ({
    ...section,
    questions: [...section.questions].sort(byOrder).map((question) => ({
      ...question,
      options: [...question.options].sort(byOrder),
    })),
  })),
});

function TestEditor({ testId }: TestEditorProps) {
  const api = useAdminTestSeries();
  const { isReady, isLoading: isBusy, error, getTest } = api;

  const [test, setTest] = useState<AdminTestDetail | null>(null);
  // What the details form holds while it is open; null when it is closed.
  const [draft, setDraft] = useState<TestDetailsDraft | null>(null);
  // The success line of the last action. A failure is the hook's `error`.
  const [notice, setNotice] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (): Promise<void> => {
    const result = await getTest(testId);
    if (result.ok) {
      setTest(inOrder(result.data));
    }
  }, [getTest, testId]);

  useEffect(() => {
    if (isReady) {
      void load();
    }
  }, [isReady, load]);

  // The button that failed may be far down the page: bring the reason into view.
  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ block: 'center' });
    }
  }, [error]);

  const apply = useCallback<ApplyTestChange>(async (request, doneMessage) => {
    setNotice(null);
    const result = await request;
    if (result.ok) {
      setTest(inOrder(result.data));
      setNotice(doneMessage);
    }
    return result.ok;
  }, []);

  if (!isReady || test === null) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          {isReady && (
            <Link className={styles.back} href={TEST_SERIES_DASHBOARD_HREF}>
              {BACK_LABEL}
            </Link>
          )}
          {isReady && error ? (
            <ErrorMessage
              title={LOAD_ERROR_TITLE}
              message={error.message}
              retryLabel={RETRY_LABEL}
              onRetry={load}
            />
          ) : (
            <LoadingIndicator fullPanel />
          )}
        </div>
      </div>
    );
  }

  const totalMinutes = test.timeLimitSeconds / SECONDS_PER_MINUTE;
  const stats: [label: string, value: string | number][] = [
    [TIME_STAT, formatMinutes(test.timeLimitSeconds)],
    [QUESTIONS_STAT, test.totalQuestions],
    [MARKS_STAT, formatMarks(test.totalMarks)],
    [ATTEMPTS_STAT, test.attemptCount],
  ];

  const handleSaveDetails = async (
    event: FormEvent<HTMLFormElement>,
    details: TestDetailsDraft,
  ): Promise<void> => {
    event.preventDefault();
    const saved = await apply(
      api.updateTest(test.id, {
        title: details.title.trim(),
        description: details.description.trim(),
        // A locked test refuses a time, even an unchanged one.
        ...(test.isLocked
          ? {}
          : { timeLimitSeconds: Number(details.minutes) * SECONDS_PER_MINUTE }),
      }),
      DETAILS_SAVED_MESSAGE,
    );
    if (saved) {
      setDraft(null);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <Link className={styles.back} href={TEST_SERIES_DASHBOARD_HREF}>
          {BACK_LABEL}
        </Link>

        <header className={styles.card}>
          <p className={styles.label}>{test.seriesTitle}</p>
          {draft === null ? (
            <>
              <div className={styles.titleRow}>
                <h1 className={styles.title}>{test.title}</h1>
                <span className={test.isPublished ? styles.tagLive : styles.tag}>
                  {test.isPublished ? PUBLISHED_LABEL : DRAFT_LABEL}
                </span>
              </div>
              {test.description && (
                <p className={styles.description}>{test.description}</p>
              )}
            </>
          ) : (
            <form
              className={styles.form}
              onSubmit={(event) => handleSaveDetails(event, draft)}
            >
              <Input
                id="test-title"
                label={TITLE_LABEL}
                value={draft.title}
                required
                maxLength={LIMITS.titleMax}
                disabled={isBusy}
                onChange={(event) => setDraft({ ...draft, title: event.target.value })}
              />
              <Input
                id="test-description"
                label={DESCRIPTION_LABEL}
                value={draft.description}
                maxLength={LIMITS.descriptionMax}
                disabled={isBusy}
                onChange={(event) =>
                  setDraft({ ...draft, description: event.target.value })
                }
              />
              <Input
                id="test-minutes"
                label={MINUTES_LABEL}
                type="number"
                inputMode="numeric"
                min={LIMITS.testMinutesMin}
                max={LIMITS.testMinutesMax}
                step={1}
                value={draft.minutes}
                required
                hint={test.isLocked ? MINUTES_LOCKED_HINT : undefined}
                disabled={isBusy || test.isLocked}
                onChange={(event) => setDraft({ ...draft, minutes: event.target.value })}
              />
              <div className={styles.actions}>
                <Button type="submit" isLoading={isBusy}>
                  {SAVE_LABEL}
                </Button>
                <Button variant="ghost" disabled={isBusy} onClick={() => setDraft(null)}>
                  {CANCEL_LABEL}
                </Button>
              </div>
            </form>
          )}

          <dl className={styles.stats}>
            {stats.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.actions}>
            {draft === null && (
              <Button
                variant="secondary"
                disabled={isBusy}
                onClick={() =>
                  setDraft({
                    title: test.title,
                    description: test.description,
                    minutes: String(totalMinutes),
                  })
                }
              >
                {EDIT_DETAILS_LABEL}
              </Button>
            )}
            <Button
              variant={test.isPublished ? 'secondary' : 'primary'}
              disabled={isBusy}
              onClick={() =>
                apply(
                  api.updateTest(test.id, { isPublished: !test.isPublished }),
                  test.isPublished ? TEST_UNPUBLISHED_MESSAGE : TEST_PUBLISHED_MESSAGE,
                )
              }
            >
              {test.isPublished ? UNPUBLISH_LABEL : PUBLISH_LABEL}
            </Button>
          </div>
        </header>

        {error ? (
          <div ref={errorRef} className={styles.error} role="alert">
            <p>{error.message}</p>
            {error.fields && (
              <ul>
                {error.fields.map(({ field, reason }, index) => (
                  <li key={`${index}-${field}`}>{reason}</li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          notice && (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          )
        )}

        {test.isLocked && (
          <p className={styles.lock}>
            {test.attemptCount > 0 ? LOCKED_BY_ATTEMPTS_TEXT : LOCKED_BY_PUBLISH_TEXT}
          </p>
        )}

        <h2 className={styles.sectionsTitle}>{SECTIONS_TITLE}</h2>
        {test.sections.length === 0 && (
          <EmptyState title={SECTIONS_EMPTY_TITLE} message={SECTIONS_EMPTY_MESSAGE} />
        )}
        {test.sections.map((section, index) => (
          <SectionEditor
            key={section.id}
            section={section}
            number={index + 1}
            isLocked={test.isLocked}
            isFirst={index === 0}
            isLast={index === test.sections.length - 1}
            maxMinutes={totalMinutes}
            api={api}
            onApply={apply}
          />
        ))}

        {/* A locked test takes no new sections, so the form is not offered. */}
        {!test.isLocked && (
          <section className={styles.card}>
            <h2 className={styles.cardTitle}>{ADD_SECTION_TITLE}</h2>
            <SectionForm
              isLocked={false}
              isBusy={isBusy}
              maxMinutes={totalMinutes}
              submitLabel={ADD_SECTION_LABEL}
              onSubmit={(input) =>
                apply(api.createSection(test.id, input), SECTION_ADDED_MESSAGE)
              }
            />
          </section>
        )}
      </div>
    </div>
  );
}

export default TestEditor;
