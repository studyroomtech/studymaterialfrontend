// Constants for the admin dashboard page: its two tabs.

import { TEST_SERIES_TAB_ID } from '@/components/TestSeriesManager/TestSeriesManager.constant';

export const MATERIALS_TAB_ID = 'study-material';

/** The tabs in display order. A tab's id is also its address hash. */
export const DASHBOARD_TABS = [
  { id: MATERIALS_TAB_ID, label: 'Study Material' },
  { id: TEST_SERIES_TAB_ID, label: 'Test Series' },
] as const;

export const DASHBOARD_TABS_LABEL = 'Dashboard sections';
