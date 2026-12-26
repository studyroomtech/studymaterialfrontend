'use client';

// Test series browse hooks:
//   - `useTestSeriesList`  GET /api/test-series
//   - `useTestSeries`      GET /api/test-series/:id
//
// Both routes work signed out. A valid learner Access Token is sent when there
// is one, so the Backend can fill in `access`, `attemptedCount` and each test's
// `attempt`. A sign-in or sign-out changes the token and fetches again.

import { useCallback, useState } from 'react';

import type { SeriesDetail, SeriesListResponse } from '@/types/testSeries.types';

import { buildApiUrl } from './apiClient';
import { TEST_SERIES_ROUTES } from './testSeries.constant';
import { useApiResource } from './useApiResource';
import type { UseTestSeriesResult } from './useTestSeries.types';
import { useAccessToken } from '../useAccessToken';

const useReloadableResource = <TData>(
  path: string | null,
): UseTestSeriesResult<TData> => {
  const { token, hasValidToken } = useAccessToken();
  const [reloadKey, setReloadKey] = useState<number>(0);
  const reload = useCallback((): void => setReloadKey((key) => key + 1), []);

  // `useApiResource` fetches again whenever the URL changes, so a reload is a
  // new cache-busting key (the same trick as `useMaterialReviews`).
  const url =
    path === null
      ? null
      : buildApiUrl(path, reloadKey > 0 ? { _r: String(reloadKey) } : undefined);

  const state = useApiResource<TData>(url, {
    authToken: hasValidToken ? token : null,
  });

  return { ...state, reload };
};

export const useTestSeriesList = (): UseTestSeriesResult<SeriesListResponse> =>
  useReloadableResource<SeriesListResponse>(TEST_SERIES_ROUTES.series);

/** Passing an empty or `null` id leaves the hook idle. */
export const useTestSeries = (
  seriesId: string | null,
): UseTestSeriesResult<SeriesDetail> =>
  useReloadableResource<SeriesDetail>(
    seriesId !== null && seriesId.length > 0
      ? `${TEST_SERIES_ROUTES.series}/${encodeURIComponent(seriesId)}`
      : null,
  );
