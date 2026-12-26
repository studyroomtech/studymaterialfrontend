// Types for the admin test series hook (`useAdminTestSeries.ts`).

import type {
  AdminSeriesDetail,
  AdminSeriesListResponse,
  AdminTestDetail,
  QuestionInput,
  QuestionPatch,
  SectionInput,
  SectionPatch,
  SeriesInput,
  TestInput,
  TestPatch,
} from '@/types/testSeries.types';
import type { HttpError, HttpResult } from '@/utils/http.types';

/** What every change inside a test resolves to: the whole test, or a typed error. */
export type AdminTestResult = Promise<HttpResult<AdminTestDetail>>;

/** What every change to a series resolves to. */
export type AdminSeriesResult = Promise<HttpResult<AdminSeriesDetail>>;

/** The API calls. Their identity is stable, so they are safe in effect dependency lists. */
export interface AdminTestSeriesCalls {
  listSeries: () => Promise<HttpResult<AdminSeriesListResponse>>;
  getSeries: (seriesId: string) => AdminSeriesResult;
  createSeries: (input: SeriesInput) => AdminSeriesResult;
  updateSeries: (seriesId: string, patch: Partial<SeriesInput>) => AdminSeriesResult;
  deleteSeries: (seriesId: string) => Promise<HttpResult<void>>;

  createTest: (seriesId: string, input: TestInput) => AdminTestResult;
  getTest: (testId: string) => AdminTestResult;
  updateTest: (testId: string, patch: TestPatch) => AdminTestResult;
  deleteTest: (testId: string) => Promise<HttpResult<void>>;

  createSection: (testId: string, input: SectionInput) => AdminTestResult;
  updateSection: (sectionId: string, patch: SectionPatch) => AdminTestResult;
  deleteSection: (sectionId: string) => AdminTestResult;

  createQuestion: (sectionId: string, input: QuestionInput) => AdminTestResult;
  importQuestions: (sectionId: string, questions: QuestionInput[]) => AdminTestResult;
  updateQuestion: (questionId: string, patch: QuestionPatch) => AdminTestResult;
  deleteQuestion: (questionId: string) => AdminTestResult;
}

export interface UseAdminTestSeriesResult extends AdminTestSeriesCalls {
  /**
   * True once the page has mounted and the signed-in user is an admin. Render a
   * loading state until then: a visitor who is not an admin is being redirected.
   */
  isReady: boolean;
  /** True while any request is in flight. */
  isLoading: boolean;
  /** The failure of the latest request, or null. Cleared when the next one starts. */
  error: HttpError | null;
}
