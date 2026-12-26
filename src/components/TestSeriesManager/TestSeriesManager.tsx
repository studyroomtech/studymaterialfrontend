'use client';

// TestSeriesManager — the Test Series tab of the admin dashboard.
//
// Lists every series, creates one, and opens one to edit its details, publish
// or unpublish it, delete it and manage its tests. A test's sections and
// questions are edited on its own page (`/admin/tests/{id}`).
//
// `useAdminTestSeries` makes the calls and redirects a visitor who is not an
// admin. Its `error` is the error banner, so a delete the server refuses (409)
// shows the server's reason.

import { useCallback, useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';

import Button from '@/components/Button/Button';
import EmptyState from '@/components/EmptyState/EmptyState';
import ErrorMessage from '@/components/ErrorMessage/ErrorMessage';
import Input from '@/components/Input/Input';
import LoadingIndicator from '@/components/LoadingIndicator/LoadingIndicator';
import {
  SECONDS_PER_MINUTE,
  TEST_SERIES_LIMITS as LIMITS,
} from '@/hooks/api/testSeries.constant';
import { useAdminTestSeries } from '@/hooks/api/useAdminTestSeries';
import type { AdminSeriesResult } from '@/hooks/api/useAdminTestSeries.types';
import type {
  AdminSeriesDetail,
  AdminSeriesSummary,
  SeriesInput,
} from '@/types/testSeries.types';
import type { HttpResult } from '@/utils/http.types';
import { formatPrice } from '@/utils/price';
import { MAX_PAID_AMOUNT } from '@/utils/price.constant';
import { formatMarks, formatMinutes } from '@/utils/testFormat';

import styles from './TestSeriesManager.module.scss';
import {
  ADD_TEST_LABEL,
  ADD_TEST_TITLE,
  ADMIN_TESTS_PATH,
  ALL_SERIES_TITLE,
  ATTEMPTS_STAT,
  CLOSE_LABEL,
  CREATE_SERIES_LABEL,
  DELETE_SERIES_CONFIRM,
  DELETE_SERIES_LABEL,
  DELETE_TEST_CONFIRM,
  DELETE_TEST_LABEL,
  DESCRIPTION_LABEL,
  DRAFT_LABEL,
  EDIT_TEST_LABEL,
  EMPTY_SERIES_DRAFT,
  EMPTY_TEST_DRAFT,
  LIST_ERROR_TITLE,
  MANAGE_LABEL,
  MANAGER_SUBTITLE,
  MANAGER_TITLE,
  MARKS_STAT,
  NEW_SERIES_TITLE,
  PRICE_HINT,
  PRICE_LABEL,
  PRICE_STAT,
  PUBLISH_LABEL,
  PUBLISH_NOW_LABEL,
  PUBLISHED_LABEL,
  QUESTIONS_STAT,
  RETRY_LABEL,
  SAVE_LABEL,
  SECTIONS_STAT,
  SERIES_CREATED_MESSAGE,
  SERIES_DELETED_MESSAGE,
  SERIES_EMPTY_MESSAGE,
  SERIES_EMPTY_TITLE,
  SERIES_PUBLISHED_MESSAGE,
  SERIES_SAVED_MESSAGE,
  SERIES_UNPUBLISHED_MESSAGE,
  TEST_ADDED_MESSAGE,
  TEST_DELETED_MESSAGE,
  TEST_MINUTES_LABEL,
  TESTS_EMPTY_TEXT,
  TESTS_STAT,
  TESTS_TITLE,
  TIME_STAT,
  TITLE_LABEL,
  UNPUBLISH_LABEL,
} from './TestSeriesManager.constant';
import type {
  SeriesDraft,
  SeriesFieldsProps,
  StatsProps,
} from './TestSeriesManager.types';

/** The request body for a draft. A blank or 0 price is a free series. */
const toSeriesInput = (draft: SeriesDraft): SeriesInput => ({
  title: draft.title.trim(),
  description: draft.description.trim(),
  priceAmount: Number(draft.price) || null,
});

/** The title, description and price fields of the create and edit forms. */
function SeriesFields({ idPrefix, draft, disabled, onChange }: SeriesFieldsProps) {
  return (
    <>
      <Input
        id={`${idPrefix}-title`}
        label={TITLE_LABEL}
        value={draft.title}
        required
        maxLength={LIMITS.titleMax}
        disabled={disabled}
        onChange={(event) => onChange({ ...draft, title: event.target.value })}
      />
      <Input
        id={`${idPrefix}-description`}
        label={DESCRIPTION_LABEL}
        value={draft.description}
        maxLength={LIMITS.descriptionMax}
        disabled={disabled}
        onChange={(event) =>
          onChange({ ...draft, description: event.target.value })
        }
      />
      <Input
        id={`${idPrefix}-price`}
        label={PRICE_LABEL}
        type="number"
        inputMode="numeric"
        min={0}
        max={MAX_PAID_AMOUNT}
        step={1}
        value={draft.price}
        hint={PRICE_HINT}
        disabled={disabled}
        onChange={(event) => onChange({ ...draft, price: event.target.value })}
      />
    </>
  );
}

/** Short label and value pairs on one wrapping line. */
function Stats({ items }: StatsProps) {
  return (
    <dl className={styles.stats}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function TestSeriesManager() {
  const api = useAdminTestSeries();
  const { isReady, isLoading: isBusy, error, listSeries } = api;

  const [seriesList, setSeriesList] = useState<AdminSeriesSummary[] | null>(null);
  // The series opened with Manage, and what its edit form holds.
  const [selected, setSelected] = useState<AdminSeriesDetail | null>(null);
  const [seriesDraft, setSeriesDraft] = useState(EMPTY_SERIES_DRAFT);
  const [newSeries, setNewSeries] = useState(EMPTY_SERIES_DRAFT);
  const [publishNow, setPublishNow] = useState(false);
  const [newTest, setNewTest] = useState(EMPTY_TEST_DRAFT);
  // The success line of the last action. A failure is the hook's `error`.
  const [notice, setNotice] = useState<string | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  const loadList = useCallback(async (): Promise<void> => {
    const result = await listSeries();
    if (result.ok) {
      setSeriesList(result.data.series);
    }
  }, [listSeries]);

  useEffect(() => {
    if (isReady) {
      void loadList();
    }
  }, [isReady, loadList]);

  // The button that failed may be far down the page: bring the reason into view.
  useEffect(() => {
    if (error) {
      errorRef.current?.scrollIntoView({ block: 'center' });
    }
  }, [error]);

  const openSeries = (detail: AdminSeriesDetail): void => {
    setSelected(detail);
    setSeriesDraft({
      title: detail.title,
      description: detail.description,
      price: detail.priceAmount ? String(detail.priceAmount) : '',
    });
  };

  /** Run a call that returns a series. On success open it and refresh the list. */
  const changeSeries = async (
    request: AdminSeriesResult,
    doneMessage: string,
  ): Promise<boolean> => {
    setNotice(null);
    const result = await request;
    if (result.ok) {
      openSeries(result.data);
      setNotice(doneMessage);
      void loadList();
    }
    return result.ok;
  };

  /** Run a call on a test of a series. On success refresh that series and the list. */
  const changeTests = async (
    request: Promise<HttpResult<unknown>>,
    doneMessage: string,
    seriesId: string,
  ): Promise<boolean> => {
    setNotice(null);
    const result = await request;
    if (!result.ok) {
      return false;
    }
    setNotice(doneMessage);
    const [detail] = await Promise.all([api.getSeries(seriesId), loadList()]);
    if (detail.ok) {
      setSelected(detail.data);
    }
    return true;
  };

  const handleManage = async (seriesId: string): Promise<void> => {
    setNotice(null);
    if (selected?.id === seriesId) {
      setSelected(null);
      return;
    }
    const result = await api.getSeries(seriesId);
    if (result.ok) {
      openSeries(result.data);
    }
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const created = await changeSeries(
      api.createSeries({ ...toSeriesInput(newSeries), isPublished: publishNow }),
      SERIES_CREATED_MESSAGE,
    );
    if (created) {
      setNewSeries(EMPTY_SERIES_DRAFT);
      setPublishNow(false);
    }
  };

  const handleDeleteSeries = async (seriesId: string): Promise<void> => {
    if (!window.confirm(DELETE_SERIES_CONFIRM)) {
      return;
    }
    setNotice(null);
    const result = await api.deleteSeries(seriesId);
    if (result.ok) {
      setSelected(null);
      setNotice(SERIES_DELETED_MESSAGE);
      void loadList();
    }
  };

  const handleAddTest = async (
    event: FormEvent<HTMLFormElement>,
    seriesId: string,
  ): Promise<void> => {
    event.preventDefault();
    const added = await changeTests(
      api.createTest(seriesId, {
        title: newTest.title.trim(),
        description: newTest.description.trim(),
        timeLimitSeconds: Number(newTest.minutes) * SECONDS_PER_MINUTE,
      }),
      TEST_ADDED_MESSAGE,
      seriesId,
    );
    if (added) {
      setNewTest(EMPTY_TEST_DRAFT);
    }
  };

  const handleDeleteTest = (testId: string, seriesId: string): void => {
    if (window.confirm(DELETE_TEST_CONFIRM)) {
      void changeTests(api.deleteTest(testId), TEST_DELETED_MESSAGE, seriesId);
    }
  };

  if (!isReady) {
    return (
      <div className={styles.page}>
        <div className={styles.container}>
          <LoadingIndicator fullPanel />
        </div>
      </div>
    );
  }

  // The panel under the open series: its details, its tests, and a form to add one.
  const openPanel = selected !== null && (
    <div className={styles.panel}>
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          void changeSeries(
            api.updateSeries(selected.id, toSeriesInput(seriesDraft)),
            SERIES_SAVED_MESSAGE,
          );
        }}
      >
        <SeriesFields
          idPrefix={`series-${selected.id}`}
          draft={seriesDraft}
          disabled={isBusy}
          onChange={setSeriesDraft}
        />
        <div className={styles.actions}>
          <Button type="submit" isLoading={isBusy}>
            {SAVE_LABEL}
          </Button>
          <Button
            variant="secondary"
            disabled={isBusy}
            onClick={() =>
              changeSeries(
                api.updateSeries(selected.id, {
                  isPublished: !selected.isPublished,
                }),
                selected.isPublished
                  ? SERIES_UNPUBLISHED_MESSAGE
                  : SERIES_PUBLISHED_MESSAGE,
              )
            }
          >
            {selected.isPublished ? UNPUBLISH_LABEL : PUBLISH_LABEL}
          </Button>
          <Button
            variant="danger"
            disabled={isBusy}
            onClick={() => handleDeleteSeries(selected.id)}
          >
            {DELETE_SERIES_LABEL}
          </Button>
        </div>
      </form>

      <h4 className={styles.panelTitle}>{TESTS_TITLE}</h4>
      {selected.tests.length === 0 ? (
        <p className={styles.muted}>{TESTS_EMPTY_TEXT}</p>
      ) : (
        <ul className={styles.list}>
          {selected.tests.map((test) => (
            <li key={test.id} className={styles.testRow}>
              <div className={styles.rowText}>
                <p className={styles.rowName}>{test.title}</p>
                <Stats
                  items={[
                    [TIME_STAT, formatMinutes(test.timeLimitSeconds)],
                    [SECTIONS_STAT, test.sectionCount],
                    [QUESTIONS_STAT, test.questionCount],
                    [MARKS_STAT, formatMarks(test.totalMarks)],
                    [ATTEMPTS_STAT, test.attemptCount],
                  ]}
                />
              </div>
              <span className={test.isPublished ? styles.tagLive : styles.tag}>
                {test.isPublished ? PUBLISHED_LABEL : DRAFT_LABEL}
              </span>
              <div className={styles.actions}>
                <Link
                  className={styles.link}
                  href={`${ADMIN_TESTS_PATH}/${encodeURIComponent(test.id)}`}
                  aria-label={`${EDIT_TEST_LABEL}: ${test.title}`}
                >
                  {EDIT_TEST_LABEL}
                </Link>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={isBusy}
                  aria-label={`${DELETE_TEST_LABEL}: ${test.title}`}
                  onClick={() => handleDeleteTest(test.id, selected.id)}
                >
                  {DELETE_TEST_LABEL}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <form
        className={styles.form}
        onSubmit={(event) => handleAddTest(event, selected.id)}
      >
        <h4 className={styles.panelTitle}>{ADD_TEST_TITLE}</h4>
        <Input
          id="new-test-title"
          label={TITLE_LABEL}
          value={newTest.title}
          required
          maxLength={LIMITS.titleMax}
          disabled={isBusy}
          onChange={(event) => setNewTest({ ...newTest, title: event.target.value })}
        />
        <Input
          id="new-test-description"
          label={DESCRIPTION_LABEL}
          value={newTest.description}
          maxLength={LIMITS.descriptionMax}
          disabled={isBusy}
          onChange={(event) =>
            setNewTest({ ...newTest, description: event.target.value })
          }
        />
        <Input
          id="new-test-minutes"
          label={TEST_MINUTES_LABEL}
          type="number"
          inputMode="numeric"
          min={LIMITS.testMinutesMin}
          max={LIMITS.testMinutesMax}
          step={1}
          value={newTest.minutes}
          required
          disabled={isBusy}
          onChange={(event) =>
            setNewTest({ ...newTest, minutes: event.target.value })
          }
        />
        <div className={styles.actions}>
          <Button type="submit" isLoading={isBusy}>
            {ADD_TEST_LABEL}
          </Button>
        </div>
      </form>
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        <header className={styles.header}>
          <h1 className={styles.title}>{MANAGER_TITLE}</h1>
          <p className={styles.muted}>{MANAGER_SUBTITLE}</p>
        </header>

        {error && seriesList !== null ? (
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

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{NEW_SERIES_TITLE}</h2>
          <form className={styles.form} onSubmit={handleCreate}>
            <SeriesFields
              idPrefix="new-series"
              draft={newSeries}
              disabled={isBusy}
              onChange={setNewSeries}
            />
            <label className={styles.check}>
              <input
                type="checkbox"
                checked={publishNow}
                disabled={isBusy}
                onChange={(event) => setPublishNow(event.target.checked)}
              />
              {PUBLISH_NOW_LABEL}
            </label>
            <div className={styles.actions}>
              <Button type="submit" isLoading={isBusy}>
                {CREATE_SERIES_LABEL}
              </Button>
            </div>
          </form>
        </section>

        <section className={styles.card}>
          <h2 className={styles.cardTitle}>{ALL_SERIES_TITLE}</h2>

          {seriesList === null &&
            (error ? (
              <ErrorMessage
                title={LIST_ERROR_TITLE}
                message={error.message}
                retryLabel={RETRY_LABEL}
                onRetry={loadList}
              />
            ) : (
              <LoadingIndicator />
            ))}

          {seriesList?.length === 0 && (
            <EmptyState title={SERIES_EMPTY_TITLE} message={SERIES_EMPTY_MESSAGE} />
          )}

          {seriesList !== null && seriesList.length > 0 && (
            <ul className={styles.list}>
              {seriesList.map((series) => {
                const isOpen = selected?.id === series.id;
                return (
                  <li
                    key={series.id}
                    className={isOpen ? styles.itemOpen : styles.item}
                  >
                    <div className={styles.row}>
                      <div className={styles.rowText}>
                        <h3 className={styles.rowName}>{series.title}</h3>
                        <Stats
                          items={[
                            [PRICE_STAT, formatPrice(series.priceAmount)],
                            [TESTS_STAT, series.testCount],
                          ]}
                        />
                      </div>
                      <span
                        className={series.isPublished ? styles.tagLive : styles.tag}
                      >
                        {series.isPublished ? PUBLISHED_LABEL : DRAFT_LABEL}
                      </span>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={isBusy}
                        aria-expanded={isOpen}
                        aria-label={`${isOpen ? CLOSE_LABEL : MANAGE_LABEL}: ${series.title}`}
                        onClick={() => handleManage(series.id)}
                      >
                        {isOpen ? CLOSE_LABEL : MANAGE_LABEL}
                      </Button>
                    </div>
                    {isOpen && openPanel}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default TestSeriesManager;
