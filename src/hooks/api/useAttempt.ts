'use client';

// Test attempt hooks (routes in studymaterialbackend/docs/test-series-api.md):
//   - `useTestSummary`    GET  /api/tests/:id                 start screen
//   - `useAttemptResult`  GET  /api/tests/:id/attempt/result  result page
//   - `useAttempt`        POST /api/tests/:id/attempt[/...]   the test player
//
// Every call here sets `suppressErrorToast`: the screens show these failures
// inline (a 409 on the result page is an expected state, not an error toast).
//
// The server keeps the time. `useAttempt` hands out the server's latest clock
// as a `ClockReading`; the screen counts down from it using elapsed real time
// and is put right by every response.

import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  AttemptClock,
  AttemptResult,
  AttemptState,
  ResponseRequest,
  TestSummary,
  TickRequest,
} from '@/types/testSeries.types';
import { httpRequest } from '@/utils/http';
import type { HttpError, HttpResult } from '@/utils/http.types';

import { buildApiUrl } from './apiClient';
import type { AsyncState } from './apiHooks.types';
import {
  ATTEMPT_HEARTBEAT_MS,
  TEST_SERIES_CONFLICT_STATUS,
  TEST_SERIES_ROUTES,
  TEST_SERIES_SEGMENTS,
} from './testSeries.constant';
import {
  MS_PER_SECOND,
  SIGNED_OUT_ERROR,
  ZERO_RETRY_MS,
} from './useAttempt.constant';
import type { ClockReading, UseAttemptResult } from './useAttempt.types';
import { useAccessToken } from '../useAccessToken';

const testUrl = (testId: string, segment?: string): string =>
  buildApiUrl(
    `${TEST_SERIES_ROUTES.tests}/${encodeURIComponent(testId)}${
      segment === undefined ? '' : `/${segment}`
    }`,
  );

const readClock = (clock: AttemptClock): ClockReading => ({
  receivedAt: performance.now(),
  remainingSeconds: clock.remainingSeconds,
  sectionRemainingSeconds: clock.currentSectionRemainingSeconds,
});

/**
 * GET one resource of a test. An empty `testId` leaves the hook idle. With
 * `requiresSignIn`, a signed-out caller gets `SIGNED_OUT_ERROR` without a
 * request. The first render is always "loading", on the server and in the
 * browser, so the token read from storage cannot cause a hydration mismatch.
 */
const useTestResource = <TData>(
  testId: string,
  segment: string | undefined,
  requiresSignIn: boolean,
): AsyncState<TData> => {
  const { token, hasValidToken } = useAccessToken();
  const authToken = hasValidToken ? token : null;

  const [state, setState] = useState<AsyncState<TData>>({
    data: null,
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    if (testId.length === 0) {
      setState({ data: null, isLoading: false, error: null });
      return undefined;
    }
    if (requiresSignIn && authToken === null) {
      setState({ data: null, isLoading: false, error: SIGNED_OUT_ERROR });
      return undefined;
    }

    const controller = new AbortController();
    setState({ data: null, isLoading: true, error: null });

    const headers: Record<string, string> = { Accept: 'application/json' };
    if (authToken !== null) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    void httpRequest<TData>(testUrl(testId, segment), {
      headers,
      signal: controller.signal,
      suppressErrorToast: true,
    }).then((result) => {
      if (controller.signal.aborted) {
        return;
      }
      setState(
        result.ok
          ? { data: result.data, isLoading: false, error: null }
          : { data: null, isLoading: false, error: result.error },
      );
    });

    return () => controller.abort();
  }, [testId, segment, requiresSignIn, authToken]);

  return state;
};

/** The start screen's data. Works signed out; adds the caller's attempt when signed in. */
export const useTestSummary = (testId: string): AsyncState<TestSummary> =>
  useTestResource<TestSummary>(testId, undefined, false);

/** The result of a completed attempt. 409 until complete, 401 when signed out. */
export const useAttemptResult = (testId: string): AsyncState<AttemptResult> =>
  useTestResource<AttemptResult>(testId, TEST_SERIES_SEGMENTS.result, true);

export const useAttempt = (testId: string): UseAttemptResult => {
  const { token } = useAccessToken();

  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [clock, setClock] = useState<ClockReading | null>(null);
  const [isStarting, setIsStarting] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<HttpError | null>(null);
  const [saveError, setSaveError] = useState<HttpError | null>(null);

  // The attempt on screen, for callbacks that outlive a render.
  const attemptRef = useRef<AttemptState | null>(null);
  // The answers the server has confirmed; a failed save falls back to these.
  const savedRef = useRef<Record<string, string[]>>({});
  // Saves go out one at a time, in click order, so the last pick wins.
  const saveQueueRef = useRef<Promise<void>>(Promise.resolve());
  // Set by Save and exit: nothing is sent or followed after it.
  const hasLeftRef = useRef<boolean>(false);

  const show = useCallback((next: AttemptState): void => {
    attemptRef.current = next;
    setAttempt(next);
  }, []);

  const post = useCallback(
    <TData>(segment: string, body: object = {}): Promise<HttpResult<TData>> =>
      httpRequest<TData>(testUrl(testId, segment), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${token ?? ''}`,
        },
        body: JSON.stringify(body),
        suppressErrorToast: true,
      }),
    [testId, token],
  );

  /** `POST …/attempt`: start, resume, or load a newly opened section. */
  const load = useCallback(async (): Promise<boolean> => {
    const result = await post<AttemptState>(TEST_SERIES_SEGMENTS.attempt);
    if (!result.ok) {
      setError(result.error);
      return false;
    }
    savedRef.current = { ...result.data.responses };
    show(result.data);
    setClock(readClock(result.data));
    setError(null);
    return true;
  }, [post, show]);

  /** Re-base the clock on a response and follow what it says about the attempt. */
  const follow = useCallback(
    async (next: AttemptClock): Promise<void> => {
      const current = attemptRef.current;
      if (current === null || hasLeftRef.current) {
        return;
      }
      setClock(readClock(next));
      if (next.status === 'completed') {
        show({ ...current, status: next.status });
      } else if (next.currentSectionId !== current.currentSectionId) {
        await load();
      }
    },
    [load, show],
  );

  const tick = useCallback(async (): Promise<void> => {
    if (hasLeftRef.current) {
      return;
    }
    const result = await post<AttemptClock>(TEST_SERIES_SEGMENTS.tick);
    if (result.ok) {
      await follow(result.data);
    }
  }, [post, follow]);

  const isRunning = attempt?.status === 'in_progress';

  // Heartbeat, for as long as the test is on screen.
  useEffect(() => {
    if (!isRunning) {
      return undefined;
    }
    const id = window.setInterval(() => void tick(), ATTEMPT_HEARTBEAT_MS);
    return () => window.clearInterval(id);
  }, [isRunning, tick]);

  // When the section or the test runs out locally, ask the server: it moves to
  // the next section or completes the attempt, and `follow` does the rest. A
  // tick that fails here is retried by the heartbeat.
  useEffect(() => {
    if (!isRunning || clock === null) {
      return undefined;
    }
    const seconds = Math.min(
      clock.remainingSeconds,
      clock.sectionRemainingSeconds ?? Infinity,
    );
    const delay = Math.max(
      seconds * MS_PER_SECOND - (performance.now() - clock.receivedAt),
      ZERO_RETRY_MS,
    );
    const id = window.setTimeout(() => void tick(), delay);
    return () => window.clearTimeout(id);
  }, [isRunning, clock, tick]);

  const start = useCallback(async (): Promise<boolean> => {
    setIsStarting(true);
    const ok = await load();
    setIsStarting(false);
    return ok;
  }, [load]);

  const saveResponse = useCallback(
    (questionId: string, selectedOptionIds: string[]): void => {
      const showAnswer = (optionIds: string[]): void => {
        const current = attemptRef.current;
        if (current !== null) {
          show({
            ...current,
            responses: { ...current.responses, [questionId]: optionIds },
          });
        }
      };

      showAnswer(selectedOptionIds);
      setSaveError(null);

      saveQueueRef.current = saveQueueRef.current.then(async () => {
        const body: ResponseRequest = { questionId, selectedOptionIds };
        const result = await post<AttemptClock>(
          TEST_SERIES_SEGMENTS.responses,
          body,
        );
        if (result.ok) {
          savedRef.current[questionId] = selectedOptionIds;
          setSaveError(null);
          await follow(result.data);
          return;
        }
        // Put back the last saved answer, unless a newer pick (which carries
        // the whole selection itself) or a reload has already replaced this one.
        if (attemptRef.current?.responses[questionId] === selectedOptionIds) {
          showAnswer(savedRef.current[questionId] ?? []);
        }
        setSaveError(result.error);
        if (result.error.status === TEST_SERIES_CONFLICT_STATUS) {
          await tick();
        }
      });
    },
    [post, show, follow, tick],
  );

  /** Send `next-section` or `submit` once every pending answer has landed. */
  const finish = useCallback(
    async (segment: string): Promise<void> => {
      const sectionId = attemptRef.current?.currentSectionId;
      setIsSubmitting(true);
      setError(null);
      await saveQueueRef.current;
      // The section moved on while the answers were landing: what the learner
      // confirmed no longer matches what the server would close.
      if (attemptRef.current?.currentSectionId === sectionId) {
        // `next-section` names the section being closed. The server leaves the
        // attempt as it is when that section is no longer the open one, so a
        // request that lands late, or twice, cannot skip the next section.
        const body =
          segment === TEST_SERIES_SEGMENTS.nextSection &&
          sectionId !== null &&
          sectionId !== undefined
            ? { sectionId }
            : {};
        const result = await post<AttemptClock>(segment, body);
        if (result.ok) {
          await follow(result.data);
        } else {
          setError(result.error);
          if (result.error.status === TEST_SERIES_CONFLICT_STATUS) {
            await tick();
          }
        }
      }
      setIsSubmitting(false);
    },
    [post, follow, tick],
  );

  const submitSection = useCallback(
    (): Promise<void> => finish(TEST_SERIES_SEGMENTS.nextSection),
    [finish],
  );

  const endTest = useCallback(
    (): Promise<void> => finish(TEST_SERIES_SEGMENTS.submit),
    [finish],
  );

  const leave = useCallback(async (): Promise<void> => {
    hasLeftRef.current = true;
    await saveQueueRef.current;
    const body: TickRequest = { leaving: true };
    await post<AttemptClock>(TEST_SERIES_SEGMENTS.tick, body);
  }, [post]);

  return {
    attempt,
    clock,
    isStarting,
    isSubmitting,
    error,
    saveError,
    start,
    saveResponse,
    submitSection,
    endTest,
    leave,
  };
};
