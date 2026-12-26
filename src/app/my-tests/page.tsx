// My Tests page.
//
// Lists every test series the learner can see (`useTestSeriesList`) in up to
// three groups, each hidden when empty:
//   1. "Continue or review"  the learner has started at least one of its tests.
//   2. "Available to you"    free or owned, nothing started yet.
//   3. "Buy to unlock"       locked, nothing started yet.
// A series appears once, in the first group it fits.
//
// A locked series can be bought from its card. The buy flow is the one the Paid
// Library uses (`usePayment`: learner token or Download Gate, Razorpay Checkout,
// server-side verification); after a verified payment the list is loaded again
// so the series shows as purchased.

"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import DownloadGateModal from "@/components/DownloadGateModal/DownloadGateModal";
import EmptyState from "@/components/EmptyState/EmptyState";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import LoadingIndicator from "@/components/LoadingIndicator/LoadingIndicator";
import PaymentModal from "@/components/PaymentModal/PaymentModal";
import TestSeriesCard from "@/components/TestSeriesCard/TestSeriesCard";
import { usePayment } from "@/hooks/api/usePayment";
import { PAYMENT_PHASE } from "@/hooks/api/usePayment.constant";
import { useTestSeriesList } from "@/hooks/api/useTestSeries";
import { useAccessToken } from "@/hooks/useAccessToken";

import styles from "./page.module.scss";
import {
  ACCOUNT_HREF,
  EMPTY_MESSAGE,
  EMPTY_TITLE,
  ERROR_MESSAGE,
  ERROR_TITLE,
  GROUP_AVAILABLE_TITLE,
  GROUP_CONTINUE_TITLE,
  GROUP_LOCKED_TITLE,
  LOADING_LABEL,
  MY_TESTS_SUBTITLE,
  MY_TESTS_TITLE,
  PAYMENT_FAILED_MESSAGE,
  PAYMENT_FAILED_TITLE,
  PAYMENT_SUCCESS_MESSAGE,
  SIGN_IN_HINT,
  SIGN_IN_LABEL,
} from "./page.constant";

function MyTestsPage() {
  const { data, isLoading, error, reload } = useTestSeriesList();
  const { hasValidToken } = useAccessToken();
  const payment = usePayment();
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  const { isEntitled, reset } = payment;

  // A verified payment: confirm it, clear the flow, and load the list again so
  // the series comes back as owned.
  useEffect(() => {
    if (isEntitled) {
      setShowSuccess(true);
      reset();
      reload();
    }
  }, [isEntitled, reset, reload]);

  const series = useMemo(() => data?.series ?? [], [data]);

  const groups = useMemo(() => {
    const started = series.filter((item) => item.attemptedCount > 0);
    const notStarted = series.filter((item) => item.attemptedCount === 0);
    return [
      { title: GROUP_CONTINUE_TITLE, items: started },
      {
        title: GROUP_AVAILABLE_TITLE,
        items: notStarted.filter((item) => item.access !== "locked"),
      },
      {
        title: GROUP_LOCKED_TITLE,
        items: notStarted.filter((item) => item.access === "locked"),
      },
    ].filter((group) => group.items.length > 0);
  }, [series]);

  const handleBuy = (seriesId: string): void => {
    setShowSuccess(false);
    payment.startSeriesCheckout(seriesId);
  };

  const isPayBusy = payment.isInitiating || payment.isVerifying;
  const activeSeries = series.find(
    (item) => item.id === payment.activeSeriesId,
  );
  const showPaymentFailure =
    payment.phase === PAYMENT_PHASE.failed &&
    payment.failureMessage !== undefined;

  return (
    <main className={styles.main}>
      <header className={styles.header}>
        <h1 className={styles.title}>{MY_TESTS_TITLE}</h1>
        <p className={styles.subtitle}>{MY_TESTS_SUBTITLE}</p>
      </header>

      {/* Shown once the list has loaded, so the server render and the first
          client render agree (the token is only known in the browser). */}
      {data !== null && !hasValidToken ? (
        <p className={styles.signInHint}>
          {SIGN_IN_HINT}{" "}
          <Link href={ACCOUNT_HREF} className={styles.signInLink}>
            {SIGN_IN_LABEL}
          </Link>
        </p>
      ) : null}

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

      {isLoading && data === null ? (
        <LoadingIndicator fullPanel label={LOADING_LABEL} />
      ) : null}

      {/* A failed load never clears a list that is already on screen. */}
      {error !== null ? (
        <ErrorMessage
          title={ERROR_TITLE}
          message={ERROR_MESSAGE}
          onRetry={reload}
        />
      ) : null}

      {data !== null && error === null && series.length === 0 ? (
        <EmptyState title={EMPTY_TITLE} message={EMPTY_MESSAGE} />
      ) : null}

      {groups.map((group) => (
        <section
          key={group.title}
          className={styles.group}
          aria-label={group.title}
        >
          <h2 className={styles.groupTitle}>{group.title}</h2>
          <ul className={styles.cardList}>
            {group.items.map((item) => (
              <li key={item.id} className={styles.cardItem}>
                <TestSeriesCard
                  series={item}
                  onBuy={handleBuy}
                  isBusy={isPayBusy && payment.activeSeriesId === item.id}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}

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
        materialTitle={activeSeries?.title}
        onSuccess={payment.handleCheckoutSuccess}
        onDismiss={payment.handleCheckoutDismiss}
        onFailure={payment.handleCheckoutFailure}
      />
    </main>
  );
}

export default MyTestsPage;
