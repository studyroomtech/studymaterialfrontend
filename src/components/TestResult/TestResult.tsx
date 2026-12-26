// TestResult — a completed attempt, read-only.
//
// The score and the counts first, then marks per section, then every question
// grouped by section with the answer key. Each verdict is written out
// ("Correct", "Your answer", "Not answered"); the success and danger colours
// only repeat what the text says.

import { classNames } from "@/utils/classnames";
import {
  formatClock,
  formatMarks,
  formatSignedMarks,
} from "@/utils/testFormat";

import styles from "./TestResult.module.scss";
import {
  BLANK_COUNT_LABEL,
  CORRECT_COUNT_LABEL,
  CORRECT_TAG,
  EXPLANATION_HEADING,
  MARKS_LABEL,
  OUT_OF_LABEL,
  OUTCOME_LABELS,
  QUESTION_LABEL,
  RESULT_LABEL,
  SCORE_COLUMN,
  SCORE_LABEL,
  SECTION_COLUMN,
  SECTIONS_HEADING,
  TIME_SPENT_LABEL,
  WRONG_COUNT_LABEL,
  YOUR_ANSWER_TAG,
} from "./TestResult.constant";
import type { TestResultProps } from "./TestResult.types";

/** A score can fall below zero; show it with a real minus sign. */
const formatScore = (value: number): string =>
  value < 0 ? formatSignedMarks(value) : formatMarks(value);

function TestResult({ result }: TestResultProps) {
  const stats = [
    { label: CORRECT_COUNT_LABEL, value: String(result.correctCount) },
    { label: WRONG_COUNT_LABEL, value: String(result.wrongCount) },
    { label: BLANK_COUNT_LABEL, value: String(result.blankCount) },
    { label: TIME_SPENT_LABEL, value: formatClock(result.timeSpentSeconds) },
  ];

  return (
    <article className={styles.root}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>
          {result.seriesTitle} · {RESULT_LABEL}
        </p>
        <h1 className={styles.title}>{result.testTitle}</h1>
      </header>

      <div className={styles.summary}>
        <p className={styles.score}>
          <span className={styles.scoreLabel}>{SCORE_LABEL}</span>
          <span className={styles.scoreValue}>{formatScore(result.score)}</span>
          <span className={styles.scoreTotal}>
            {OUT_OF_LABEL} {formatMarks(result.totalMarks)}
          </span>
        </p>
        <dl className={styles.stats}>
          {stats.map((stat) => (
            <div key={stat.label} className={styles.stat}>
              <dt className={styles.statLabel}>{stat.label}</dt>
              <dd className={styles.statValue}>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <section className={styles.block}>
        <h2 className={styles.blockHeading}>{SECTIONS_HEADING}</h2>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">{SECTION_COLUMN}</th>
                <th scope="col" className={styles.numeric}>
                  {SCORE_COLUMN}
                </th>
              </tr>
            </thead>
            <tbody>
              {result.sections.map((section) => (
                <tr key={section.id}>
                  <th scope="row">{section.title}</th>
                  <td className={styles.numeric}>
                    {formatScore(section.score)} {OUT_OF_LABEL}{" "}
                    {formatMarks(section.totalMarks)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {result.sections.map((section) => (
        <section key={section.id} className={styles.block}>
          <h2 className={styles.blockHeading}>{section.title}</h2>
          <ol className={styles.questions}>
            {section.questions.map((question, index) => (
              <li key={question.id} className={styles.question}>
                <div className={styles.questionHeader}>
                  <span className={styles.questionNumber}>
                    {QUESTION_LABEL} {index + 1}
                  </span>
                  <span
                    className={classNames(
                      styles.tag,
                      styles[question.outcome],
                    )}
                  >
                    {OUTCOME_LABELS[question.outcome]}
                  </span>
                  <span className={styles.marks}>
                    {formatSignedMarks(question.marksAwarded)} {MARKS_LABEL}
                  </span>
                </div>

                <p className={styles.questionText}>{question.text}</p>

                <ul className={styles.options}>
                  {question.options.map((option) => {
                    const isPicked = question.selectedOptionIds.includes(
                      option.id,
                    );
                    return (
                      <li
                        key={option.id}
                        className={classNames(styles.option, {
                          [styles.optionCorrect]: option.isCorrect,
                          [styles.optionWrong]: isPicked && !option.isCorrect,
                        })}
                      >
                        <span className={styles.optionText}>{option.text}</span>
                        {option.isCorrect ? (
                          <span
                            className={classNames(styles.tag, styles.correct)}
                          >
                            {CORRECT_TAG}
                          </span>
                        ) : null}
                        {isPicked ? (
                          <span
                            className={classNames(
                              styles.tag,
                              option.isCorrect ? styles.correct : styles.wrong,
                            )}
                          >
                            {YOUR_ANSWER_TAG}
                          </span>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>

                {question.explanation.trim().length > 0 ? (
                  <div className={styles.explanation}>
                    <h3 className={styles.explanationHeading}>
                      {EXPLANATION_HEADING}
                    </h3>
                    <p className={styles.explanationText}>
                      {question.explanation}
                    </p>
                  </div>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </article>
  );
}

export default TestResult;
