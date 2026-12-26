'use client';

// `useAdminTestSeries` — the admin test series API (see
// studymaterialbackend/docs/test-series-api.md), for the dashboard's Test
// Series tab and the test editor.
//
// Like `useAdminMaterials`, authorization comes from the account Access Token
// whose roles include `role_admin`, sent as the Bearer credential. The hook
// also carries the admin guard those two screens share with StudyMaterialTab:
// a visitor who is not an admin is redirected to sign in, and `isReady` turns
// true once the page has mounted with an admin token.
//
// `isLoading` and `error` describe the requests made through this instance.
// A failed request also raises the global error toast, as every API call does.

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { ADMIN_LOGIN_PATH } from '@/components/StudyMaterialTab/StudyMaterialTab.constant';
import type { QuestionImportRequest } from '@/types/testSeries.types';
import { httpRequest } from '@/utils/http';
import { HTTP_ERROR_KIND } from '@/utils/http.constant';
import type { HttpError, HttpResult } from '@/utils/http.types';

import { buildApiUrl } from './apiClient';
import {
  TEST_SERIES_ROUTES as ROUTES,
  TEST_SERIES_SEGMENTS as SEGMENTS,
} from './testSeries.constant';
import type {
  AdminTestSeriesCalls,
  UseAdminTestSeriesResult,
} from './useAdminTestSeries.types';
import { useAccessToken } from '../useAccessToken';

/** The error a call resolves to, without a request, when the user is not an admin. */
const forbiddenError = (): HttpError => ({
  kind: HTTP_ERROR_KIND.api,
  message: 'You must be signed in as an administrator to perform this action.',
  status: 403,
  code: 'FORBIDDEN',
});

/** Build `/base/id` or `/base/id/segment`, encoding the id. */
const path = (base: string, id: string, segment?: string): string =>
  `${base}/${encodeURIComponent(id)}${segment ? `/${segment}` : ''}`;

export const useAdminTestSeries = (): UseAdminTestSeriesResult => {
  const router = useRouter();
  const { token, isAdmin } = useAccessToken();
  const [pendingCount, setPendingCount] = useState(0);
  const [error, setError] = useState<HttpError | null>(null);

  // Decide on the redirect only after mount, once the token has been read
  // from storage.
  const [hasMounted, setHasMounted] = useState(false);
  useEffect(() => {
    setHasMounted(true);
  }, []);
  useEffect(() => {
    if (hasMounted && !isAdmin) {
      router.replace(ADMIN_LOGIN_PATH);
    }
  }, [hasMounted, isAdmin, router]);

  const send = useCallback(
    async <TData>(
      method: string,
      url: string,
      body?: unknown,
    ): Promise<HttpResult<TData>> => {
      if (!isAdmin || token === null) {
        const authError = forbiddenError();
        setError(authError);
        return { ok: false, error: authError };
      }
      setPendingCount((count) => count + 1);
      setError(null);
      const result = await httpRequest<TData>(buildApiUrl(url), {
        method,
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (!result.ok) {
        setError(result.error);
      }
      setPendingCount((count) => count - 1);
      return result;
    },
    [isAdmin, token],
  );

  // Kept apart from the loading and error state so the calls keep their
  // identity between renders and are safe in effect dependency lists.
  const calls = useMemo<AdminTestSeriesCalls>(
    () => ({
      listSeries: () => send('GET', ROUTES.adminSeries),
      getSeries: (seriesId) => send('GET', path(ROUTES.adminSeries, seriesId)),
      createSeries: (input) => send('POST', ROUTES.adminSeries, input),
      updateSeries: (seriesId, patch) =>
        send('PATCH', path(ROUTES.adminSeries, seriesId), patch),
      deleteSeries: (seriesId) =>
        send('DELETE', path(ROUTES.adminSeries, seriesId)),

      createTest: (seriesId, input) =>
        send('POST', path(ROUTES.adminSeries, seriesId, SEGMENTS.tests), input),
      getTest: (testId) => send('GET', path(ROUTES.adminTests, testId)),
      updateTest: (testId, patch) =>
        send('PATCH', path(ROUTES.adminTests, testId), patch),
      deleteTest: (testId) => send('DELETE', path(ROUTES.adminTests, testId)),

      createSection: (testId, input) =>
        send('POST', path(ROUTES.adminTests, testId, SEGMENTS.sections), input),
      updateSection: (sectionId, patch) =>
        send('PATCH', path(ROUTES.adminSections, sectionId), patch),
      deleteSection: (sectionId) =>
        send('DELETE', path(ROUTES.adminSections, sectionId)),

      createQuestion: (sectionId, input) =>
        send('POST', path(ROUTES.adminSections, sectionId, SEGMENTS.questions), input),
      importQuestions: (sectionId, questions) =>
        send(
          'POST',
          path(ROUTES.adminSections, sectionId, SEGMENTS.questionsImport),
          { questions } satisfies QuestionImportRequest,
        ),
      updateQuestion: (questionId, patch) =>
        send('PATCH', path(ROUTES.adminQuestions, questionId), patch),
      deleteQuestion: (questionId) =>
        send('DELETE', path(ROUTES.adminQuestions, questionId)),
    }),
    [send],
  );

  return useMemo(
    () => ({
      isReady: hasMounted && isAdmin,
      isLoading: pendingCount > 0,
      error,
      ...calls,
    }),
    [hasMounted, isAdmin, pendingCount, error, calls],
  );
};
