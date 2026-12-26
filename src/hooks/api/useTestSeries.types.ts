// Types for the test series browse hooks (`useTestSeries.ts`).

import type { AsyncState } from './apiHooks.types';

/** The usual async state plus a way to fetch the same resource again. */
export interface UseTestSeriesResult<TData> extends AsyncState<TData> {
  /** Fetch again, e.g. after a purchase. The current data stays until it lands. */
  reload: () => void;
}
