"use client";

// Test series page.
//
// Loads one series from `GET /api/test-series/:id` (`useTestSeries`) and shows:
//   - a header with its title, description, rating and price; a locked series
//     also has "Buy now", the same Download Gate + Razorpay flow as the Paid
//     Library (`usePayment`). After a verified payment the series is loaded
//     again so its tests unlock.
//   - its tests, each with one action that follows the learner's attempt:
//     Start, Resume (with the time left) or View result (with the score). While
//     the series is locked a test not yet started shows a disabled "Buy the
//     series to start".
//   - the reviews of the series (the shared `ReviewsSection`, pointed at the
//     series routes).
//
// The test player (`/tests/:id`) and its result page are separate routes; this
// page only links to them.

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import Button from "@/components/Button/Button";
import DownloadGateModal from "@/components/DownloadGateModal/DownloadGateModal";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import LoadingIndicator from "@/components/LoadingIndicator/LoadingIndicator";
import PaymentModal from "@/components/PaymentModal/PaymentModal";
import RatingBadge from "@/components/RatingBadge/RatingBadge";
import ReviewsSection from "@/components/ReviewsSection/ReviewsSection";
import { TEST_SERIES_ROUTES } from "@/hooks/api/testSeries.constant";
import { usePayment } from "@/hooks/api/usePayment";
import { PAYMENT_PHASE } from "@/hooks/api/usePayment.constant";
import { useTestSeries } from "@/hooks/api/useTestSeries";
import { formatPrice } from "@/utils/price";
import { formatClock, formatMarks, formatMinutes } from "@/utils/testFormat";

import styles from "./page.module.scss";
import {
  BACK_HREF,
  BACK_LABEL,
  BUY_NOW_LABEL,
  LOAD_ERROR_MESSAGE,
  LOAD_ERROR_TITLE,
  LOADING_LABEL,
  LOCKED_ACTION_LABEL,
  MARKS_LABEL,
  NO_TESTS_MESSAGE,
  NOT_FOUND_MESSAGE,
  NOT_FOUND_STATUS,
  NOT_FOUND_TITLE,
  PAYMENT_FAILED_MESSAGE,
  PAYMENT_FAILED_TITLE,
  PAYMENT_SUCCESS_MESSAGE,
  PRICE_LABEL,
  QUESTIONS_LABEL,
  RESULT_SEGMENT,
  RESUME_LABEL,
  REVIEW_NOUN,
  SCORE_LABEL,
  SECTIONS_LABEL,
  START_LABEL,
  TEST_ROUTE,
  TESTS_HEADING,
  TIME_LABEL,
  TIME_LEFT_SUFFIX,
  VIEW_RESULT_LABEL,
} from "./page.constant";
import type { TestRowProps } from "./page.types";

function TestRow({ test, isLocked }: TestRowProps) {
  const { attempt } = test;
  const testHref = `${TEST_ROUTE}/${test.id}`;

  const facts = [
    [TIME_LABEL, formatMinutes(test.timeLimitSeconds)],
    [QUESTIONS_LABEL, String(test.totalQuestions)],
    [MARKS_LABEL, formatMarks(test.totalMarks)],
    [SECTIONS_LABEL, String(test.sectionCount)],
  ];

  // The row's one action, by attempt state. A locked series overrides it below.
  let label: string = START_LABEL;
  let href = testHref;
  let tone = styles.actionPrimary;
  let note: string | null = null;
  if (attempt?.status === "in_progress") {
    label = RESUME_LABEL;
    note = `${formatClock(attempt.remainingSeconds)} ${TIME_LEFT_SUFFIX}`;
  } else if (attempt?.status === "completed") {
    label = VIEW_RESULT_LABEL;
    href = `${testHref}/${RESULT_SEGMENT}`;
    tone = styles.actionSecondary;
    if (attempt.score !== null) {
      note = `${SCORE_LABEL} ${formatMarks(attempt.score)} / ${formatMarks(test.totalMarks)}`;
    }
  }

  return (
    <li className={styles.testRow}>
      <div className={styles.testInfo}>
        <h3 className={styles.testTitle}>{test.title}</h3>
        {test.description.length > 0 ? (
          <p className={styles.testDescription}>{test.description}</p>
        ) : null}
        <dl className={styles.facts}>
          {facts.map(([factLabel, value]) => (
            <div key={factLabel} className={styles.fact}>
              <dt className={styles.factLabel}>{factLabel}</dt>
              <dd className={styles.factValue}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className={styles.testAction}>
        {/* An attempt already made stays reachable: the Backend resumes it and
            shows its result even when the series has since become paid. */}
        {isLocked && attempt === null ? (
          <Button variant="secondary" disabled>
            {LOCKED_ACTION_LABEL}
          </Button>
        ) : (
          <>
            {note !== null ? (
              <span className={styles.actionNote}>{note}</span>
            ) : null}
            <Link
              href={href}
              className={`${styles.action} ${tone}`}
              aria-label={`${label}: ${test.title}`}
            >
              {label}
            </Link>
          </>
        )}
      </div>
    </li>
  );
}

function TestSeriesPage() {
  const { id } = useParams<{ id: string }>();
  const { data: series, isLoading, error, reload } = useTestSeries(id);
  const payment = usePayment();
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  const { isEntitled, reset } = payment;

  // A verified payment: confirm it, clear the flow, and load the series again
  // so it comes back as owned and its tests unlock.
  useEffect(() => {
    if (isEntitled) {
      setShowSuccess(true);
      reset();
      reload();
    }
  }, [isEntitled, reset, reload]);

  const isLocked = series?.access === "locked";
  const isNotFound = error?.status === NOT_FOUND_STATUS;
  const showPaymentFailure =
    payment.phase === PAYMENT_PHASE.failed &&
    payment.failureMessage !== undefined;

  return (
    <main className={styles.main}>
      <Link href={BACK_HREF} className={styles.backLink}>
        {BACK_LABEL}
      </Link>

      {isLoading && series === null ? (
        <LoadingIndicator fullPanel label={LOADING_LABEL} />
      ) : null}

      {/* A failed load never clears a series that is already on screen. */}
      {error !== null ? (
        <ErrorMessage
          title={isNotFound ? NOT_FOUND_TITLE : LOAD_ERROR_TITLE}
          message={isNotFound ? NOT_FOUND_MESSAGE : LOAD_ERROR_MESSAGE}
          onRetry={isNotFound ? undefined : reload}
        />
      ) : null}

      {series !== null ? (
        <>
          <header className={styles.header}>
            <div className={styles.headerText}>
              <h1 className={styles.title}>{series.title}</h1>
              <RatingBadge
                averageRating={series.averageRating}
                reviewCount={series.reviewCount}
                size="md"
              />
              {series.description.length > 0 ? (
                <p className={styles.description}>{series.description}</p>
              ) : null}
            </div>
            <div className={styles.buyBox}>
              <p className={styles.price}>
                <span className={styles.priceLabel}>{PRICE_LABEL}</span>
                <span className={styles.priceValue}>
                  {formatPrice(series.priceAmount, {
                    currency: series.currency,
                  })}
                </span>
              </p>
              {isLocked ? (
                <Button
                  variant="primary"
                  onClick={() => {
                    setShowSuccess(false);
                    payment.startSeriesCheckout(series.id);
                  }}
                  // Also busy while the series reloads after a payment, so the
                  // button cannot be pressed again before it goes away.
                  isLoading={
                    payment.isInitiating || payment.isVerifying || isLoading
                  }
                >
                  {BUY_NOW_LABEL}
                </Button>
              ) : null}
            </div>
          </header>

          {showSuccess ? (
            <p className={styles.successBanner} role="status">
              {PAYMENT_SUCCESS_MESSAGE}
            </p>
          ) : null}

          {showPaymentFailure ? (
            <ErrorMessage
              title={PAYMENT_FAILED_TITLE}
              message={payment.failureMessage ?? PAYMENT_FAILED_MESSAGE}
              onRetry={payment.reset}
            />
          ) : null}

          <section className={styles.section} aria-labelledby="tests-heading">
            <h2 id="tests-heading" className={styles.sectionHeading}>
              {TESTS_HEADING}
            </h2>
            {series.tests.length === 0 ? (
              <p className={styles.emptyNote}>{NO_TESTS_MESSAGE}</p>
            ) : (
              <ul className={styles.testList}>
                {series.tests.map((test) => (
                  <TestRow key={test.id} test={test} isLocked={isLocked} />
                ))}
              </ul>
            )}
          </section>

          {/* Keyed by access so a purchase remounts it and re-checks whether
              the learner may now review. */}
          <ReviewsSection
            key={series.access}
            materialId={series.id}
            isPaid={series.isPaid}
            reviewsBasePath={TEST_SERIES_ROUTES.series}
            adminReviewsPath={TEST_SERIES_ROUTES.adminSeriesReviews}
            noun={REVIEW_NOUN}
          />

          {/* Collects the learner's identity before a payment can be initiated. */}
          <DownloadGateModal
            isOpen={payment.isGateOpen}
            onSubmit={payment.submitGate}
            onCancel={payment.cancelGate}
            isSubmitting={payment.isSubmittingGate}
            requirePassword={payment.requirePassword}
            submitError={payment.gateError}
          />

          {/* Razorpay Checkout launcher. */}
          <PaymentModal
            isOpen={payment.isModalOpen}
            order={payment.order}
            materialTitle={series.title}
            onSuccess={payment.handleCheckoutSuccess}
            onDismiss={payment.handleCheckoutDismiss}
            onFailure={payment.handleCheckoutFailure}
          />
        </>
      ) : null}
    </main>
  );
}

export default TestSeriesPage;
