"use client";

// TestPlayer — the screen a learner takes a test on.
//
// It fills the viewport: a top bar with the test title and the countdowns,
// and below it exactly one of three views:
//   1. the full screen cover, after the learner left full screen or hid the tab;
//   2. the confirmation for Submit section or End test;
//   3. the test itself: section tabs, one question, the number grid, the actions.
// Views 1 and 2 replace the questions rather than sit on top of them, so
// nothing behind them can be read or reached by keyboard.
//
// All server work (saving, heartbeat, the clock) is in `useAttempt`; this
// component only keeps what is on screen: the section and question in view,
// the pending confirmation and the cover. The countdowns work out their value
// from the server's latest reading and elapsed real time, so they keep running
// while the cover is up.

import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

import Button from "@/components/Button/Button";
import LoadingIndicator from "@/components/LoadingIndicator/LoadingIndicator";
import { MS_PER_SECOND } from "@/hooks/api/useAttempt.constant";
import type {
  AttemptQuestion,
  AttemptSection,
} from "@/types/testSeries.types";
import { classNames } from "@/utils/classnames";
import { formatClock, formatSignedMarks } from "@/utils/testFormat";

import styles from "./TestPlayer.module.scss";
import {
  ACTION_FAILED_PREFIX,
  ANSWERED_COUNT_LABEL,
  ANSWERED_LABEL,
  CLEAR_LABEL,
  CONFIRM_BACK_LABEL,
  CONFIRM_TEXT_ID,
  CONFIRM_TITLE_ID,
  COUNTDOWN_REFRESH_MS,
  COVER_ACTION_LABEL,
  COVER_MESSAGE,
  COVER_TEXT_ID,
  COVER_TITLE,
  COVER_TITLE_ID,
  CURRENT_LABEL,
  END_TEST_LABEL,
  END_TEST_MESSAGE,
  END_TEST_TITLE,
  GRID_LABEL,
  LOADING_SECTION_LABEL,
  MARKS_CORRECT_LABEL,
  MARKS_WRONG_LABEL,
  MULTIPLE_HINT,
  NEXT_LABEL,
  OF_LABEL,
  PREVIOUS_LABEL,
  QUESTION_LABEL,
  SAVE_AND_EXIT_LABEL,
  SAVE_FAILED_PREFIX,
  SECTION_STATE_LABELS,
  SECTION_TIMER_LABEL,
  SECTIONS_NAV_LABEL,
  SINGLE_HINT,
  SUBMIT_SECTION_LABEL,
  SUBMIT_SECTION_MESSAGE,
  SUBMIT_SECTION_TITLE,
  TOTAL_TIMER_LABEL,
  UNANSWERED_LABEL,
  UNANSWERED_MANY,
  UNANSWERED_ONE,
} from "./TestPlayer.constant";
import type {
  ConfirmKind,
  CountdownProps,
  PendingConfirm,
  TestPlayerProps,
} from "./TestPlayer.types";

const isAnswered = (
  responses: Record<string, string[]>,
  questionId: string,
): boolean => (responses[questionId]?.length ?? 0) > 0;

const countAnswered = (
  section: AttemptSection,
  responses: Record<string, string[]>,
): number =>
  section.questions.filter((question) => isAnswered(responses, question.id))
    .length;

/**
 * One countdown. `now` only makes it repaint; the value shown is always the
 * server's reading minus the real time that has passed since it arrived.
 */
function Countdown({ label, seconds, receivedAt }: CountdownProps) {
  const [now, setNow] = useState<number>(() => performance.now());

  useEffect(() => {
    const id = window.setInterval(
      () => setNow(performance.now()),
      COUNTDOWN_REFRESH_MS,
    );
    return () => window.clearInterval(id);
  }, []);

  const elapsed = Math.floor(Math.max(0, now - receivedAt) / MS_PER_SECOND);

  return (
    <div className={styles.timer}>
      <span className={styles.timerLabel}>{label}</span>
      <span className={styles.timerValue} role="timer" aria-label={label}>
        {formatClock(seconds - elapsed)}
      </span>
    </div>
  );
}

function TestPlayer({ session, fullscreen, onSaveAndExit }: TestPlayerProps) {
  const { attempt, clock } = session;
  const { isSupported, isFullscreen, enter } = fullscreen;

  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(
    null,
  );
  const [indexBySection, setIndexBySection] = useState<Record<string, number>>(
    {},
  );
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(
    null,
  );
  const [isCovered, setIsCovered] = useState<boolean>(false);

  // Leaving full screen hides the questions.
  const wasFullscreenRef = useRef<boolean>(isFullscreen);
  useEffect(() => {
    if (wasFullscreenRef.current && !isFullscreen) {
      setIsCovered(true);
    }
    wasFullscreenRef.current = isFullscreen;
  }, [isFullscreen]);

  // So does hiding the tab. Where the browser has no full screen at all there
  // is nothing to return to, so there is no cover.
  useEffect(() => {
    if (!isSupported) {
      return undefined;
    }
    const handleVisibility = (): void => {
      if (document.hidden) {
        setIsCovered(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [isSupported]);

  if (attempt === null || clock === null) {
    return null;
  }

  // A fixed-order test has one open section; any other test has all of them
  // open and the learner picks one from the tabs.
  const openSections = attempt.sections.filter((item) => item.state === "open");
  const section: AttemptSection | undefined =
    openSections.find((item) => item.id === selectedSectionId) ??
    openSections[0];
  const sectionId = section?.id ?? "";
  const questions = section?.questions ?? [];
  const index = Math.max(
    0,
    Math.min(indexBySection[sectionId] ?? 0, questions.length - 1),
  );
  const question: AttemptQuestion | undefined = questions[index];
  const selected =
    question !== undefined ? (attempt.responses[question.id] ?? []) : [];

  const isLastSection =
    attempt.sections[attempt.sections.length - 1]?.id === sectionId;
  const finishKind: ConfirmKind =
    attempt.isSequential && !isLastSection ? "section" : "end";
  // A confirmation asked for one section never carries over to another.
  const confirmKind =
    pendingConfirm !== null && pendingConfirm.sectionId === sectionId
      ? pendingConfirm.kind
      : null;
  const unansweredCount = openSections.reduce(
    (total, item) =>
      total + item.questions.length - countAnswered(item, attempt.responses),
    0,
  );

  const goTo = (next: number): void =>
    setIndexBySection((previous) => ({ ...previous, [sectionId]: next }));

  const handleConfirm = async (): Promise<void> => {
    if (confirmKind === "section") {
      await session.submitSection();
    } else {
      await session.endTest();
    }
    setPendingConfirm(null);
  };

  // A refused request still uncovers: the test then goes on in the normal page,
  // as it does where full screen does not exist.
  const handleReturn = async (): Promise<void> => {
    await enter();
    setIsCovered(false);
  };

  const failure = session.saveError ?? session.error;

  let view: ReactNode;
  if (isCovered) {
    view = (
      <div className={styles.panelWrap}>
        <div
          className={styles.panel}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={COVER_TITLE_ID}
          aria-describedby={COVER_TEXT_ID}
        >
          <h2 id={COVER_TITLE_ID} className={styles.panelTitle}>
            {COVER_TITLE}
          </h2>
          <p id={COVER_TEXT_ID} className={styles.panelText}>
            {COVER_MESSAGE}
          </p>
          <div className={styles.panelActions}>
            <Button
              size="lg"
              className={styles.actionButton}
              autoFocus
              onClick={handleReturn}
            >
              {COVER_ACTION_LABEL}
            </Button>
          </div>
        </div>
      </div>
    );
  } else if (confirmKind !== null) {
    const isSection = confirmKind === "section";
    view = (
      <div className={styles.panelWrap}>
        <div
          className={styles.panel}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={CONFIRM_TITLE_ID}
          aria-describedby={CONFIRM_TEXT_ID}
        >
          <h2 id={CONFIRM_TITLE_ID} className={styles.panelTitle}>
            {isSection ? SUBMIT_SECTION_TITLE : END_TEST_TITLE}
          </h2>
          <p id={CONFIRM_TEXT_ID} className={styles.panelText}>
            {isSection ? SUBMIT_SECTION_MESSAGE : END_TEST_MESSAGE}
          </p>
          {unansweredCount > 0 ? (
            <p className={styles.panelNote}>
              {unansweredCount}{" "}
              {unansweredCount === 1 ? UNANSWERED_ONE : UNANSWERED_MANY}
            </p>
          ) : null}
          <div className={styles.panelActions}>
            <Button
              variant="secondary"
              size="lg"
              className={styles.actionButton}
              autoFocus
              disabled={session.isSubmitting}
              onClick={() => setPendingConfirm(null)}
            >
              {CONFIRM_BACK_LABEL}
            </Button>
            <Button
              size="lg"
              className={styles.actionButton}
              isLoading={session.isSubmitting}
              onClick={handleConfirm}
            >
              {isSection ? SUBMIT_SECTION_LABEL : END_TEST_LABEL}
            </Button>
          </div>
        </div>
      </div>
    );
  } else {
    view = (
      <>
        <nav className={styles.tabs} aria-label={SECTIONS_NAV_LABEL}>
          <ul className={styles.tabList}>
            {attempt.sections.map((item) => {
              const isOpen = item.state === "open";
              const isActive = item.id === sectionId;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={classNames(styles.tab, {
                      [styles.tabActive]: isActive,
                    })}
                    disabled={!isOpen}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => setSelectedSectionId(item.id)}
                  >
                    <span className={styles.tabTitle}>{item.title}</span>
                    <span className={styles.tabState}>
                      {isOpen
                        ? `${countAnswered(item, attempt.responses)} ${OF_LABEL} ${item.questionCount} ${ANSWERED_COUNT_LABEL}`
                        : SECTION_STATE_LABELS[item.state]}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className={styles.body}>
          {section !== undefined && question !== undefined ? (
            <div className={styles.layout}>
              <section className={styles.question}>
                <p className={styles.sectionMeta}>
                  {section.title} · {MARKS_CORRECT_LABEL}{" "}
                  {formatSignedMarks(section.marks)} · {MARKS_WRONG_LABEL}{" "}
                  {formatSignedMarks(-section.negativeMarks)}
                </p>
                <h2 className={styles.questionNumber}>
                  {QUESTION_LABEL} {index + 1} {OF_LABEL} {questions.length}
                </h2>
                <p className={styles.questionText}>{question.text}</p>

                <fieldset className={styles.fieldset}>
                  <legend className={styles.hint}>
                    {section.questionType === "single"
                      ? SINGLE_HINT
                      : MULTIPLE_HINT}
                  </legend>
                  <div className={styles.options}>
                    {question.options.map((option) => {
                      const isPicked = selected.includes(option.id);
                      const isSingle = section.questionType === "single";
                      const next = isSingle
                        ? [option.id]
                        : isPicked
                          ? selected.filter((id) => id !== option.id)
                          : [...selected, option.id];
                      return (
                        <label
                          key={option.id}
                          className={classNames(styles.option, {
                            [styles.optionPicked]: isPicked,
                          })}
                        >
                          <input
                            type={isSingle ? "radio" : "checkbox"}
                            name={question.id}
                            className={styles.optionInput}
                            checked={isPicked}
                            onChange={() =>
                              session.saveResponse(question.id, next)
                            }
                          />
                          <span className={styles.optionText}>
                            {option.text}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div>
                  <Button
                    variant="ghost"
                    className={styles.actionButton}
                    disabled={selected.length === 0}
                    onClick={() => session.saveResponse(question.id, [])}
                  >
                    {CLEAR_LABEL}
                  </Button>
                </div>
              </section>

              <aside className={styles.grid} aria-label={GRID_LABEL}>
                <h2 className={styles.gridTitle}>{section.title}</h2>
                <p className={styles.gridSummary}>
                  {countAnswered(section, attempt.responses)} {OF_LABEL}{" "}
                  {questions.length} {ANSWERED_COUNT_LABEL}
                </p>
                <ol className={styles.gridList}>
                  {questions.map((item, itemIndex) => {
                    const answered = isAnswered(attempt.responses, item.id);
                    const isCurrent = itemIndex === index;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={classNames(styles.cell, {
                            [styles.cellAnswered]: answered,
                            [styles.cellCurrent]: isCurrent,
                          })}
                          aria-current={isCurrent ? "true" : undefined}
                          aria-label={`${QUESTION_LABEL} ${itemIndex + 1}, ${
                            answered ? ANSWERED_LABEL : UNANSWERED_LABEL
                          }`}
                          onClick={() => goTo(itemIndex)}
                        >
                          {itemIndex + 1}
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <ul className={styles.legend} aria-hidden="true">
                  <li className={styles.legendItem}>
                    <span
                      className={classNames(styles.swatch, styles.cellAnswered)}
                    />
                    {ANSWERED_LABEL}
                  </li>
                  <li className={styles.legendItem}>
                    <span className={styles.swatch} />
                    {UNANSWERED_LABEL}
                  </li>
                  <li className={styles.legendItem}>
                    <span
                      className={classNames(styles.swatch, styles.cellCurrent)}
                    />
                    {CURRENT_LABEL}
                  </li>
                </ul>
              </aside>
            </div>
          ) : (
            <LoadingIndicator fullPanel label={LOADING_SECTION_LABEL} />
          )}
        </div>

        {failure !== null ? (
          <p className={styles.notice} role="alert">
            {session.saveError !== null
              ? SAVE_FAILED_PREFIX
              : ACTION_FAILED_PREFIX}{" "}
            {failure.message}
          </p>
        ) : null}

        <footer className={styles.actions}>
          <div className={styles.actionGroup}>
            <Button
              variant="secondary"
              className={styles.actionButton}
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
            >
              {PREVIOUS_LABEL}
            </Button>
            <Button
              variant="secondary"
              className={styles.actionButton}
              disabled={index >= questions.length - 1}
              onClick={() => goTo(index + 1)}
            >
              {NEXT_LABEL}
            </Button>
          </div>
          <div className={styles.actionGroup}>
            <Button
              variant="ghost"
              className={styles.actionButton}
              onClick={onSaveAndExit}
            >
              {SAVE_AND_EXIT_LABEL}
            </Button>
            <Button
              className={styles.actionButton}
              disabled={section === undefined}
              onClick={() =>
                setPendingConfirm({ kind: finishKind, sectionId })
              }
            >
              {finishKind === "section" ? SUBMIT_SECTION_LABEL : END_TEST_LABEL}
            </Button>
          </div>
        </footer>
      </>
    );
  }

  return (
    <div className={styles.player}>
      <header className={styles.topBar}>
        <h1 className={styles.title}>{attempt.testTitle}</h1>
        <div className={styles.timers}>
          {clock.sectionRemainingSeconds !== null ? (
            <Countdown
              label={SECTION_TIMER_LABEL}
              seconds={clock.sectionRemainingSeconds}
              receivedAt={clock.receivedAt}
            />
          ) : null}
          <Countdown
            label={TOTAL_TIMER_LABEL}
            seconds={clock.remainingSeconds}
            receivedAt={clock.receivedAt}
          />
        </div>
      </header>
      {view}
    </div>
  );
}

export default TestPlayer;
