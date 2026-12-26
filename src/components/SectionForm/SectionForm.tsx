'use client';

// SectionForm — the fields of one section: title, answer type, marks per
// question, negative mark and an optional time limit. The test editor uses it
// to add a section and SectionEditor to edit one.
//
// On a locked test only the title stays editable; the caller decides what to
// send. The browser checks the limits through the inputs' own attributes and
// the Backend API stays the judge.

import { useId, useState } from 'react';
import type { FormEvent } from 'react';

import Button from '@/components/Button/Button';
import Input from '@/components/Input/Input';
import {
  SECONDS_PER_MINUTE,
  TEST_SERIES_LIMITS as LIMITS,
} from '@/hooks/api/testSeries.constant';
import type { QuestionType } from '@/types/testSeries.types';

import styles from './SectionForm.module.scss';
import {
  ANSWER_TYPE_LABEL,
  ANSWER_TYPE_NAMES,
  ANSWER_TYPES,
  CANCEL_LABEL,
  EMPTY_SECTION_DRAFT,
  MARKS_LABEL,
  MARKS_STEP,
  NEGATIVE_MARKS_HINT,
  NEGATIVE_MARKS_LABEL,
  SECTION_MINUTES_HINT,
  SECTION_MINUTES_LABEL,
  SECTION_TITLE_LABEL,
} from './SectionForm.constant';
import type { SectionDraft, SectionFormProps } from './SectionForm.types';

function SectionForm({
  section,
  isLocked,
  isBusy,
  maxMinutes,
  submitLabel,
  onSubmit,
  onCancel,
}: SectionFormProps) {
  const formId = useId();
  const [draft, setDraft] = useState<SectionDraft>(() =>
    section
      ? {
          title: section.title,
          questionType: section.questionType,
          marks: String(section.marks),
          negativeMarks: String(section.negativeMarks),
          minutes:
            section.timeLimitSeconds === null
              ? ''
              : String(section.timeLimitSeconds / SECONDS_PER_MINUTE),
        }
      : EMPTY_SECTION_DRAFT,
  );
  const set = (change: Partial<SectionDraft>): void =>
    setDraft((current) => ({ ...current, ...change }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const saved = await onSubmit({
      title: draft.title.trim(),
      questionType: draft.questionType,
      marks: Number(draft.marks),
      negativeMarks: Number(draft.negativeMarks),
      timeLimitSeconds:
        draft.minutes.trim() === ''
          ? null
          : Number(draft.minutes) * SECONDS_PER_MINUTE,
    });
    if (saved && !section) {
      setDraft(EMPTY_SECTION_DRAFT);
    }
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Input
        id={`${formId}-title`}
        label={SECTION_TITLE_LABEL}
        value={draft.title}
        required
        maxLength={LIMITS.titleMax}
        disabled={isBusy}
        onChange={(event) => set({ title: event.target.value })}
      />
      <div className={styles.grid}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${formId}-type`}>
            {ANSWER_TYPE_LABEL}
          </label>
          <select
            id={`${formId}-type`}
            className={styles.select}
            value={draft.questionType}
            disabled={isBusy || isLocked}
            onChange={(event) =>
              set({ questionType: event.target.value as QuestionType })
            }
          >
            {ANSWER_TYPES.map((type) => (
              <option key={type} value={type}>
                {ANSWER_TYPE_NAMES[type]}
              </option>
            ))}
          </select>
        </div>
        <Input
          id={`${formId}-marks`}
          label={MARKS_LABEL}
          type="number"
          inputMode="decimal"
          min={LIMITS.marksMin}
          max={LIMITS.marksMax}
          step={MARKS_STEP}
          value={draft.marks}
          required
          disabled={isBusy || isLocked}
          onChange={(event) => set({ marks: event.target.value })}
        />
        <Input
          id={`${formId}-negative`}
          label={NEGATIVE_MARKS_LABEL}
          type="number"
          inputMode="decimal"
          min={0}
          max={LIMITS.negativeMarksMax}
          step={MARKS_STEP}
          value={draft.negativeMarks}
          hint={NEGATIVE_MARKS_HINT}
          disabled={isBusy || isLocked}
          onChange={(event) => set({ negativeMarks: event.target.value })}
        />
        <Input
          id={`${formId}-minutes`}
          label={SECTION_MINUTES_LABEL}
          type="number"
          inputMode="numeric"
          min={LIMITS.sectionMinutesMin}
          max={maxMinutes}
          step={1}
          value={draft.minutes}
          hint={SECTION_MINUTES_HINT}
          disabled={isBusy || isLocked}
          onChange={(event) => set({ minutes: event.target.value })}
        />
      </div>
      <div className={styles.actions}>
        <Button type="submit" isLoading={isBusy}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="ghost" disabled={isBusy} onClick={onCancel}>
            {CANCEL_LABEL}
          </Button>
        )}
      </div>
    </form>
  );
}

export default SectionForm;
