// Test series API shapes. These mirror the Backend API responses and request
// bodies described in studymaterialbackend/docs/test-series-api.md.
//
// Times are whole seconds. Marks and scores are plain numbers with up to two
// decimals. Price is whole rupees; null or 0 means free.

export type QuestionType = 'single' | 'multiple';
export type AttemptStatus = 'in_progress' | 'completed';
export type SeriesAccess = 'free' | 'owned' | 'locked';
export type SectionState = 'open' | 'locked' | 'upcoming';
export type QuestionOutcome = 'correct' | 'wrong' | 'blank';
export type SectionMove = 'up' | 'down';

// --- Learner: browse ---------------------------------------------------------

/** The caller's attempt at one test, as shown in listings. */
export interface AttemptSummary {
  status: AttemptStatus;
  /** Test time left. 0 once completed. */
  remainingSeconds: number;
  /** Set once the attempt is completed. */
  score: number | null;
}

export interface SeriesListItem {
  id: string;
  title: string;
  description: string;
  priceAmount: number | null;
  currency: string;
  isPaid: boolean;
  /** free: anyone signed in can take it. owned: bought (or admin). locked: must buy. */
  access: SeriesAccess;
  /** Number of tests a learner can see in the series. */
  testCount: number;
  /** How many of its tests the caller has started. 0 when signed out. */
  attemptedCount: number;
  averageRating: number | null;
  reviewCount: number;
}

export interface SeriesListResponse {
  series: SeriesListItem[];
}

export interface TestListItem {
  id: string;
  title: string;
  description: string;
  timeLimitSeconds: number;
  totalQuestions: number;
  totalMarks: number;
  sectionCount: number;
  attempt: AttemptSummary | null;
}

export interface SeriesDetail extends SeriesListItem {
  tests: TestListItem[];
}

export interface TestSectionSummary {
  id: string;
  title: string;
  questionType: QuestionType;
  questionCount: number;
  marks: number;
  negativeMarks: number;
  timeLimitSeconds: number | null;
}

/** What the start screen shows. Carries no questions. */
export interface TestSummary {
  id: string;
  seriesId: string;
  seriesTitle: string;
  title: string;
  description: string;
  timeLimitSeconds: number;
  totalQuestions: number;
  totalMarks: number;
  /** True when any section has a time limit: sections run in order and lock. */
  isSequential: boolean;
  access: SeriesAccess;
  sections: TestSectionSummary[];
  attempt: AttemptSummary | null;
}

// --- Learner: attempt ---------------------------------------------------------

export interface AttemptOption {
  id: string;
  text: string;
}

export interface AttemptQuestion {
  id: string;
  text: string;
  options: AttemptOption[];
}

export interface AttemptSection {
  id: string;
  title: string;
  questionType: QuestionType;
  marks: number;
  negativeMarks: number;
  timeLimitSeconds: number | null;
  questionCount: number;
  state: SectionState;
  /** Filled only while the section is open. */
  questions: AttemptQuestion[];
}

/** The server's view of the clock. Returned by every attempt call. */
export interface AttemptClock {
  status: AttemptStatus;
  remainingSeconds: number;
  /** The open section of a fixed-order test; null otherwise. */
  currentSectionId: string | null;
  /** Time left in the open section, when it has a limit. */
  currentSectionRemainingSeconds: number | null;
}

export interface AttemptState extends AttemptClock {
  testId: string;
  testTitle: string;
  seriesId: string;
  isSequential: boolean;
  timeLimitSeconds: number;
  sections: AttemptSection[];
  /** Saved answers: question id to the option ids picked. */
  responses: Record<string, string[]>;
}

export interface TickRequest {
  leaving?: boolean;
}

export interface ResponseRequest {
  questionId: string;
  selectedOptionIds: string[];
}

// --- Learner: result -----------------------------------------------------------

export interface ResultOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface ResultQuestion {
  id: string;
  text: string;
  explanation: string;
  selectedOptionIds: string[];
  outcome: QuestionOutcome;
  /** Positive, negative or 0. */
  marksAwarded: number;
  options: ResultOption[];
}

export interface ResultSection {
  id: string;
  title: string;
  questionType: QuestionType;
  marks: number;
  negativeMarks: number;
  score: number;
  totalMarks: number;
  questions: ResultQuestion[];
}

export interface AttemptResult {
  testId: string;
  testTitle: string;
  seriesId: string;
  seriesTitle: string;
  score: number;
  totalMarks: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  timeSpentSeconds: number;
  /** ISO 8601. */
  completedAt: string;
  sections: ResultSection[];
}

// --- Admin -----------------------------------------------------------------------

export interface AdminSeriesSummary {
  id: string;
  title: string;
  description: string;
  priceAmount: number | null;
  isPublished: boolean;
  testCount: number;
  /** ISO 8601. */
  createdAt: string;
}

export interface AdminSeriesListResponse {
  series: AdminSeriesSummary[];
}

export interface AdminTestSummary {
  id: string;
  title: string;
  description: string;
  timeLimitSeconds: number;
  isPublished: boolean;
  orderIndex: number;
  sectionCount: number;
  questionCount: number;
  totalMarks: number;
  attemptCount: number;
}

export interface AdminSeriesDetail {
  id: string;
  title: string;
  description: string;
  priceAmount: number | null;
  isPublished: boolean;
  tests: AdminTestSummary[];
}

export interface AdminOption {
  id: string;
  text: string;
  isCorrect: boolean;
  orderIndex: number;
}

export interface AdminQuestion {
  id: string;
  text: string;
  explanation: string;
  orderIndex: number;
  options: AdminOption[];
}

export interface AdminSection {
  id: string;
  title: string;
  orderIndex: number;
  questionType: QuestionType;
  marks: number;
  negativeMarks: number;
  timeLimitSeconds: number | null;
  questions: AdminQuestion[];
}

export interface AdminTestDetail {
  id: string;
  seriesId: string;
  seriesTitle: string;
  title: string;
  description: string;
  timeLimitSeconds: number;
  isPublished: boolean;
  attemptCount: number;
  /** True when published or attempted: the structure cannot change. */
  isLocked: boolean;
  totalQuestions: number;
  totalMarks: number;
  sections: AdminSection[];
}

export interface SeriesInput {
  title: string;
  description?: string;
  priceAmount?: number | null;
  isPublished?: boolean;
}

export interface TestInput {
  title: string;
  description?: string;
  timeLimitSeconds: number;
}

export interface TestPatch {
  title?: string;
  description?: string;
  timeLimitSeconds?: number;
  isPublished?: boolean;
}

export interface SectionInput {
  title: string;
  questionType: QuestionType;
  marks: number;
  negativeMarks?: number;
  timeLimitSeconds?: number | null;
}

export interface SectionPatch extends Partial<SectionInput> {
  move?: SectionMove;
}

export interface OptionInput {
  /** Send the id when editing an existing option. */
  id?: string;
  text: string;
  isCorrect: boolean;
}

export interface QuestionInput {
  text: string;
  explanation?: string;
  options: OptionInput[];
}

export interface QuestionPatch {
  text?: string;
  explanation?: string;
  options?: OptionInput[];
}

export interface QuestionImportRequest {
  questions: QuestionInput[];
}
