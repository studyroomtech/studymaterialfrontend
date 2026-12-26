'use client';

// QuestionForm — adds or edits one question: its text, 2 to 6 options, which
// of them are correct (a radio in a single-correct section, a checkbox in a
// multiple-correct one) and an explanation.
//
// On a locked test the text, the explanation, the option text and the correct
// markers can still change, but options cannot be added or removed, so every
// existing option goes back with its `id`.

import { useId, useState } from 'react';
import type { FormEvent } from 'react';

import Button from '@/components/Button/Button';
import Input from '@/components/Input/Input';
import { TEST_SERIES_LIMITS as LIMITS } from '@/hooks/api/testSeries.constant';
import type { OptionInput } from '@/types/testSeries.types';

import styles from './QuestionForm.module.scss';
import {
  ADD_OPTION_LABEL,
  CLOSE_LABEL,
  CORRECT_LABEL,
  EXPLANATION_HINT,
  EXPLANATION_LABEL,
  NEW_QUESTION_OPTION_COUNT,
  NO_CORRECT_ERROR,
  OPTION_LABEL,
  OPTION_LETTERS,
  OPTIONS_LEGENDS,
  QUESTION_TEXT_LABEL,
  REMOVE_OPTION_LABEL,
  SAVE_QUESTION_LABEL,
} from './QuestionForm.constant';
import type { QuestionFormProps } from './QuestionForm.types';

function QuestionForm({
  questionType,
  question,
  isLocked,
  isBusy,
  onSubmit,
  onCancel,
}: QuestionFormProps) {
  const formId = useId();
  const isSingle = questionType === 'single';
  const [text, setText] = useState(question?.text ?? '');
  const [explanation, setExplanation] = useState(question?.explanation ?? '');
  // An option the question already has keeps its id. One added here has none.
  const [options, setOptions] = useState<OptionInput[]>(() =>
    question
      ? question.options.map((option) => ({
          id: option.id,
          text: option.text,
          isCorrect: option.isCorrect,
        }))
      : Array.from({ length: NEW_QUESTION_OPTION_COUNT }, () => ({
          text: '',
          isCorrect: false,
        })),
  );
  const [problem, setProblem] = useState<string | null>(null);

  const setOptionText = (index: number, optionText: string): void =>
    setOptions(
      options.map((option, at) =>
        at === index ? { ...option, text: optionText } : option,
      ),
    );

  // In a single-correct section marking one option clears the others.
  const markCorrect = (index: number, isCorrect: boolean): void => {
    setProblem(null);
    setOptions(
      options.map((option, at) => {
        if (at === index) {
          return { ...option, isCorrect };
        }
        return isSingle ? { ...option, isCorrect: false } : option;
      }),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (!options.some((option) => option.isCorrect)) {
      setProblem(NO_CORRECT_ERROR);
      return;
    }
    await onSubmit({
      text: text.trim(),
      explanation: explanation.trim(),
      options: options.map((option) => ({ ...option, text: option.text.trim() })),
    });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${formId}-text`}>
          {QUESTION_TEXT_LABEL}
        </label>
        <textarea
          id={`${formId}-text`}
          className={styles.textarea}
          rows={3}
          value={text}
          required
          maxLength={LIMITS.questionTextMax}
          disabled={isBusy}
          // The form opens in place of the button that was pressed: take the focus.
          autoFocus
          onChange={(event) => setText(event.target.value)}
        />
      </div>

      <fieldset className={styles.options}>
        <legend className={styles.legend}>{OPTIONS_LEGENDS[questionType]}</legend>
        {options.map((option, index) => {
          const name = `${OPTION_LABEL} ${OPTION_LETTERS[index]}`;
          return (
            // Options have no identity of their own until saved; their place is it.
            <div key={index} className={styles.option}>
              <Input
                id={`${formId}-option-${index}`}
                className={styles.optionText}
                label={name}
                value={option.text}
                required
                maxLength={LIMITS.optionTextMax}
                disabled={isBusy}
                onChange={(event) => setOptionText(index, event.target.value)}
              />
              <label className={styles.correct}>
                <input
                  type={isSingle ? 'radio' : 'checkbox'}
                  name={`${formId}-correct`}
                  checked={option.isCorrect}
                  disabled={isBusy}
                  aria-label={`${CORRECT_LABEL}: ${name}`}
                  onChange={(event) => markCorrect(index, event.target.checked)}
                />
                {CORRECT_LABEL}
              </label>
              <Button
                variant="ghost"
                size="sm"
                disabled={isBusy || isLocked || options.length <= LIMITS.optionsMin}
                aria-label={`${REMOVE_OPTION_LABEL}: ${name}`}
                onClick={() => setOptions(options.filter((_, at) => at !== index))}
              >
                {REMOVE_OPTION_LABEL}
              </Button>
            </div>
          );
        })}
        <div className={styles.actions}>
          <Button
            variant="secondary"
            size="sm"
            disabled={isBusy || isLocked || options.length >= LIMITS.optionsMax}
            onClick={() => setOptions([...options, { text: '', isCorrect: false }])}
          >
            {ADD_OPTION_LABEL}
          </Button>
        </div>
        {problem && (
          <p className={styles.problem} role="alert">
            {problem}
          </p>
        )}
      </fieldset>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${formId}-explanation`}>
          {EXPLANATION_LABEL}
        </label>
        <textarea
          id={`${formId}-explanation`}
          className={styles.textarea}
          rows={2}
          value={explanation}
          maxLength={LIMITS.explanationMax}
          disabled={isBusy}
          aria-describedby={`${formId}-explanation-hint`}
          onChange={(event) => setExplanation(event.target.value)}
        />
        <p id={`${formId}-explanation-hint`} className={styles.hint}>
          {EXPLANATION_HINT}
        </p>
      </div>

      <div className={styles.actions}>
        <Button type="submit" isLoading={isBusy}>
          {SAVE_QUESTION_LABEL}
        </Button>
        <Button variant="ghost" disabled={isBusy} onClick={onCancel}>
          {CLOSE_LABEL}
        </Button>
      </div>
    </form>
  );
}

export default QuestionForm;
