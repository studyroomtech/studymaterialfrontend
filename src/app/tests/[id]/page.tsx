"use client";

// Test page: the start screen, then the player.
//
// Opening the page only loads `GET /api/tests/:id` and shows the start screen:
// what the test holds, its rules, and one main action. The clock does not
// start here. The click on Start or Resume asks for full screen (a browser
// allows that only from a click) and then starts or resumes the attempt; the
// returned state mounts `TestPlayer`. A reload therefore lands on the start
// screen again, which is intended: full screen needs a fresh click.
//
// The page also owns the two ways out of the player: Save and exit goes home
// with the attempt still in progress, and an attempt that any response reports
// as completed goes to the result page. Both leave full screen first.

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import Button from "@/components/Button/Button";
import ErrorMessage from "@/components/ErrorMessage/ErrorMessage";
import LoadingIndicator from "@/components/LoadingIndicator/LoadingIndicator";
import TestPlayer from "@/components/TestPlayer/TestPlayer";
import { useAttempt, useTestSummary } from "@/hooks/api/useAttempt";
import { useAccessToken } from "@/hooks/useAccessToken";
import { useFullscreen } from "@/hooks/useFullscreen";
import {
  formatClock,
  formatMarks,
  formatMinutes,
  formatSignedMarks,
} from "@/utils/testFormat";

import styles from "./page.module.scss";
import {
  ACCOUNT_HREF,
  COMPLETED_LABEL,
  COMPLETED_MESSAGE,
  CORRECT_COLUMN,
  HOME_HREF,
  LEAVING_LABEL,
  LOAD_ERROR_MESSAGE,
  LOAD_ERROR_TITLE,
  LOADING_LABEL,
  LOCKED_LABEL,
  LOCKED_MESSAGE,
  MARKS_LABEL,
  MARKS_NOTE,
  NO_LIMIT_LABEL,
  QUESTIONS_LABEL,
  RESULT_SEGMENT,
  RESUME_LABEL,
  RULE_SEQUENTIAL,
  RULES,
  RULES_HEADING,
  SECTION_COLUMN,
  SECTIONS_HEADING,
  SERIES_ROUTE,
  SIGN_IN_LABEL,
  SIGN_IN_MESSAGE,
  START_ERROR_TITLE,
  START_LABEL,
  TEST_ROUTE,
  TIME_LABEL,
  TIME_LEFT_LABEL,
  VIEW_RESULT_LABEL,
  WRONG_COLUMN,
} from "./page.constant";

/** Reload the page so a failed load can be tried again. */
function reloadPage(): void {
  window.location.reload();
}

function TestPage() {
  const params = useParams();
  const router = useRouter();
  const testId = typeof params?.id === "string" ? params.id : "";

  const { hasValidToken } = useAccessToken();
  const { data: summary, isLoading, error: loadError } = useTestSummary(testId);
  const session = useAttempt(testId);
  const fullscreen = useFullscreen();
  const [isLeaving, setIsLeaving] = useState<boolean>(false);

  const { exit } = fullscreen;
  const isCompleted = session.attempt?.status === "completed";
  const resultHref = `${TEST_ROUTE}/${encodeURIComponent(testId)}/${RESULT_SEGMENT}`;

  // Whichever response completes the attempt (End test, time up, a start that
  // finds it already complete), the result is the next screen.
  useEffect(() => {
    if (isCompleted) {
      void exit();
      router.replace(resultHref);
    }
  }, [isCompleted, exit, router, resultHref]);

  // Full screen never follows the learner to another page.
  useEffect(
    () => () => {
      void exit();
    },
    [exit],
  );

  // Full screen first, while the click still counts as a user gesture; then
  // the attempt. A refusal or a missing API just continues in the normal page.
  const handleStart = async (): Promise<void> => {
    await fullscreen.enter();
    const started = await session.start();
    if (!started) {
      await exit();
    }
  };

  const handleSaveAndExit = async (): Promise<void> => {
    setIsLeaving(true);
    await session.leave();
    await exit();
    router.push(HOME_HREF);
  };

  // The player is unmounted before full screen is left, so its cover never
  // flashes on the way out.
  if (isLeaving || isCompleted) {
    return (
      <div className={styles.page}>
        <LoadingIndicator
          fullPanel
          label={isLeaving ? LEAVING_LABEL : COMPLETED_LABEL}
        />
      </div>
    );
  }

  if (session.attempt !== null) {
    return (
      <TestPlayer
        session={session}
        fullscreen={fullscreen}
        onSaveAndExit={handleSaveAndExit}
      />
    );
  }

  if (summary === null) {
    return (
      <div className={styles.page}>
        {isLoading ? (
          <LoadingIndicator fullPanel label={LOADING_LABEL} />
        ) : (
          <ErrorMessage
            title={LOAD_ERROR_TITLE}
            message={loadError?.message ?? LOAD_ERROR_MESSAGE}
            onRetry={reloadPage}
          />
        )}
      </div>
    );
  }

  const seriesHref = `${SERIES_ROUTE}/${encodeURIComponent(summary.seriesId)}`;
  const rules = summary.isSequential ? [RULE_SEQUENTIAL, ...RULES] : RULES;

  // Exactly one main action, by the learner's state.
  let action: ReactNode;
  if (!hasValidToken) {
    action = (
      <>
        <p className={styles.actionMessage}>{SIGN_IN_MESSAGE}</p>
        <Link href={ACCOUNT_HREF} className={styles.linkButton}>
          {SIGN_IN_LABEL}
        </Link>
      </>
    );
  } else if (summary.access === "locked") {
    action = (
      <>
        <p className={styles.actionMessage}>{LOCKED_MESSAGE}</p>
        <Link href={seriesHref} className={styles.linkButton}>
          {LOCKED_LABEL}
        </Link>
      </>
    );
  } else if (summary.attempt?.status === "completed") {
    action = (
      <>
        <p className={styles.actionMessage}>{COMPLETED_MESSAGE}</p>
        <Link href={resultHref} className={styles.linkButton}>
          {VIEW_RESULT_LABEL}
        </Link>
      </>
    );
  } else {
    action = (
      <>
        {summary.attempt !== null ? (
          <p className={styles.actionMessage}>
            {TIME_LEFT_LABEL}:{" "}
            <span className={styles.timeLeft}>
              {formatClock(summary.attempt.remainingSeconds)}
            </span>
          </p>
        ) : null}
        <Button size="lg" isLoading={session.isStarting} onClick={handleStart}>
          {summary.attempt !== null ? RESUME_LABEL : START_LABEL}
        </Button>
      </>
    );
  }

  return (
    <div className={styles.page}>
      <Link href={seriesHref} className={styles.backLink}>
        ← {summary.seriesTitle}
      </Link>

      <header className={styles.header}>
        <h1 className={styles.title}>{summary.title}</h1>
        {summary.description.length > 0 ? (
          <p className={styles.description}>{summary.description}</p>
        ) : null}
      </header>

      <dl className={styles.facts}>
        <div className={styles.fact}>
          <dt className={styles.factLabel}>{TIME_LABEL}</dt>
          <dd className={styles.factValue}>
            {formatMinutes(summary.timeLimitSeconds)}
          </dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.factLabel}>{QUESTIONS_LABEL}</dt>
          <dd className={styles.factValue}>{summary.totalQuestions}</dd>
        </div>
        <div className={styles.fact}>
          <dt className={styles.factLabel}>{MARKS_LABEL}</dt>
          <dd className={styles.factValue}>{formatMarks(summary.totalMarks)}</dd>
        </div>
      </dl>

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>{SECTIONS_HEADING}</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{SECTION_COLUMN}</th>
                <th scope="col" className={styles.numeric}>
                  {QUESTIONS_LABEL}
                </th>
                <th scope="col" className={styles.numeric}>
                  {CORRECT_COLUMN}
                </th>
                <th scope="col" className={styles.numeric}>
                  {WRONG_COLUMN}
                </th>
                <th scope="col" className={styles.numeric}>
                  {TIME_LABEL}
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.sections.map((section) => (
                <tr key={section.id}>
                  <th scope="row">{section.title}</th>
                  <td className={styles.numeric}>{section.questionCount}</td>
                  <td className={styles.numeric}>
                    {formatSignedMarks(section.marks)}
                  </td>
                  <td className={styles.numeric}>
                    {formatSignedMarks(-section.negativeMarks)}
                  </td>
                  <td className={styles.numeric}>
                    {section.timeLimitSeconds !== null
                      ? formatMinutes(section.timeLimitSeconds)
                      : NO_LIMIT_LABEL}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.note}>{MARKS_NOTE}</p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionHeading}>{RULES_HEADING}</h2>
        <ul className={styles.rules}>
          {rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </section>

      <div className={styles.action}>
        {action}
        {session.error !== null ? (
          <ErrorMessage
            title={START_ERROR_TITLE}
            message={session.error.message}
          />
        ) : null}
      </div>
    </div>
  );
}

export default TestPage;
