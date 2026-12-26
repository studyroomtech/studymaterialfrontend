// Types for the TestSeriesManager component.

/** What the series form holds while it is typed. A blank or 0 price is a free series. */
export interface SeriesDraft {
  title: string;
  description: string;
  price: string;
}

/** What the add-test form holds while it is typed. */
export interface TestDraft {
  title: string;
  description: string;
  minutes: string;
}

export interface SeriesFieldsProps {
  /** Keeps the field ids of the create form and the edit form apart. */
  idPrefix: string;
  draft: SeriesDraft;
  disabled: boolean;
  onChange: (draft: SeriesDraft) => void;
}

export interface StatsProps {
  /** Label and value pairs, in display order. */
  items: [label: string, value: string | number][];
}
