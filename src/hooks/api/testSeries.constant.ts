// Test series API routes and input limits, shared by the admin and learner
// hooks. The limits mirror the Backend's (see
// studymaterialbackend/docs/test-series-api.md); the Backend stays the judge.

export const TEST_SERIES_ROUTES = {
  series: '/api/test-series',
  tests: '/api/tests',
  adminSeries: '/api/admin/test-series',
  adminTests: '/api/admin/tests',
  adminSections: '/api/admin/sections',
  adminQuestions: '/api/admin/questions',
  adminSeriesReviews: '/api/admin/test-series-reviews',
} as const;

export const TEST_SERIES_SEGMENTS = {
  tests: 'tests',
  sections: 'sections',
  questions: 'questions',
  questionsImport: 'questions/import',
  reviews: 'reviews',
  attempt: 'attempt',
  tick: 'attempt/tick',
  responses: 'attempt/responses',
  nextSection: 'attempt/next-section',
  submit: 'attempt/submit',
  result: 'attempt/result',
} as const;

export const TEST_SERIES_LIMITS = {
  titleMax: 200,
  descriptionMax: 2000,
  questionTextMax: 2000,
  optionTextMax: 1000,
  explanationMax: 2000,
  optionsMin: 2,
  optionsMax: 6,
  testMinutesMin: 1,
  testMinutesMax: 600,
  sectionMinutesMin: 1,
  marksMin: 0.01,
  marksMax: 100,
  negativeMarksMax: 100,
  importRowsMax: 200,
} as const;

export const SECONDS_PER_MINUTE = 60;

// How often the test screen tells the server it is still open.
export const ATTEMPT_HEARTBEAT_MS = 20000;

export const TEST_SERIES_CONFLICT_STATUS = 409;
