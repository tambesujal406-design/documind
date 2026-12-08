// The one place the Summaries, Compare and Study screens get their data from. Today these are the
// sample-data stand-ins; Phases 7 and 8 replace this file's exports with real requests to the backend,
// and nothing else in the screens has to change.
export {
  createComparison,
  createStudySet,
  createSummary,
  fetchComparison,
  fetchStudySet,
  fetchSummary,
} from './mockGenerated.ts'
