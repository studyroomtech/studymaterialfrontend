// Type declarations for the TestSeriesCard component.

import type { SeriesListItem } from "@/types/testSeries.types";

export interface TestSeriesCardProps {
  /** The series to show, as returned by `GET /api/test-series`. */
  series: SeriesListItem;
  /**
   * Called with the series id when the learner presses "Buy now". The button is
   * shown only for a locked series, and only when this is provided.
   */
  onBuy?: (seriesId: string) => void;
  /** Shows the buy button in its loading state while a payment is under way. */
  isBusy?: boolean;
  /** Optional additional class name applied to the card root element. */
  className?: string;
}
