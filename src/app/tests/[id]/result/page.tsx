"use client";

// Test result page.
//
// Loads `GET /api/tests/:id/attempt/result` and hands it to `TestResult`. Two
// failures are ordinary states with their own message and link: 409 (the test
// is not finished) and 401 (signed out). Anything else shows the error with a
// retry.
//
// The link back to the series is always there. The series id comes with the
// result; when the result does not load, the test summary (a route that also
// works signed out) is asked for it instead. Until either answers, the link
// goes to the list of all series.

import Link from "next/link";
import { useParams } from "next/navigation";

import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import LoadingIndicator from "@/components/LoadingIndicator/LoadingIndicator";
import TestResult from "@/components/TestResult/TestResult";
import { TEST_SERIES_CONFLICT_STATUS } from "@/hooks/api/testSeries.constant";
import { useAttemptResult, useTestSummary } from "@/hooks/api/useAttempt";
import { AUTH_REQUIRED_STATUS } from "@/hooks/api/useAttempt.constant";

import styles from "./page.module.scss";
import {
  ACCOUNT_HREF,
  BACK_LABEL,
  LOAD_ERROR_TITLE,
  LOADING_LABEL,
  MY_TESTS_HREF,
  NOT_FINISHED_LINK_LABEL,
  NOT_FINISHED_MESSAGE,
  NOT_FINISHED_TITLE,
  SERIES_ROUTE,
  SIGN_IN_LINK_LABEL,
  SIGN_IN_MESSAGE,
  SIGN_IN_TITLE,
  TEST_ROUTE,
} from "./page.constant";

/** Reload the page so a failed load can be tried again. */
function reloadPage(): void {
  window.location.reload();
}

function TestResultPage() {
  const params = useParams();
  const testId = typeof params?.id === "string" ? params.id : "";

  const { data: result, isLoading, error } = useAttemptResult(testId);
  const summary = useTestSummary(error !== null ? testId : "");

  const seriesId = result?.seriesId ?? summary.data?.seriesId;

  // The two expected failures, each with one way forward.
  let notice = null;
  if (error?.status === TEST_SERIES_CONFLICT_STATUS) {
    notice = {
      title: NOT_FINISHED_TITLE,
      message: NOT_FINISHED_MESSAGE,
      href: `${TEST_ROUTE}/${encodeURIComponent(testId)}`,
      label: NOT_FINISHED_LINK_LABEL,
    };
  } else if (error?.status === AUTH_REQUIRED_STATUS) {
    notice = {
      title: SIGN_IN_TITLE,
      message: SIGN_IN_MESSAGE,
      href: ACCOUNT_HREF,
      label: SIGN_IN_LINK_LABEL,
    };
  }

  return (
    <div className={styles.page}>
      <Link
        href={
          seriesId !== undefined
            ? `${SERIES_ROUTE}/${encodeURIComponent(seriesId)}`
            : MY_TESTS_HREF
        }
        className={styles.backLink}
      >
        {BACK_LABEL}
      </Link>

      {isLoading ? <LoadingIndicator fullPanel label={LOADING_LABEL} /> : null}

      {notice !== null ? (
        <div className={styles.notice} role="status">
          <h1 className={styles.noticeTitle}>{notice.title}</h1>
          <p className={styles.noticeMessage}>{notice.message}</p>
          <Link href={notice.href} className={styles.noticeLink}>
            {notice.label}
          </Link>
        </div>
      ) : null}

      {error !== null && notice === null ? (
        <ErrorMessage
          title={LOAD_ERROR_TITLE}
          message={error.message}
          onRetry={reloadPage}
        />
      ) : null}

      {result !== null ? <TestResult result={result} /> : null}
    </div>
  );
}

export default TestResultPage;
