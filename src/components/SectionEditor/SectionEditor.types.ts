// Types for the SectionEditor component.

import type { ApplyTestChange } from '@/components/TestEditor/TestEditor.types';
import type { UseAdminTestSeriesResult } from '@/hooks/api/useAdminTestSeries.types';
import type { AdminSection } from '@/types/testSeries.types';

export interface SectionEditorProps {
  section: AdminSection;
  /** 1 for the first section of the test. */
  number: number;
  /** The test's structure is fixed. See "Structure lock" in the test series API doc. */
  isLocked: boolean;
  isFirst: boolean;
  isLast: boolean;
  /** The test's total time in minutes: the most this section's limit can be. */
  maxMinutes: number;
  /** The editor's API instance, so its loading and error state cover this section too. */
  api: UseAdminTestSeriesResult;
  onApply: ApplyTestChange;
}
