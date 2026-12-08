// The shapes shared by the screens that show something the AI generated from a document: a summary,
// a comparison, a study set. They mirror the planned API (TD-003 `summaries` and `study_sets`, TD-005
// citation integrity), so Phases 7 and 8 replace the pretend server without rewriting the screens.

import type { Citation } from '../chat/types.ts'

/**
 * A piece of AI-written text with `[S1]`-style markers and the sources those markers point to. As with
 * chat answers (TD-005), the server checks the labels against the passages it really used and fills in
 * the document, page and quoted text itself, so a marker with no matching citation is never shown.
 */
export type Cited = {
  text: string
  citations: Citation[]
}

/** A generated result as the server keeps it. Generating costs time and money, so it is stored and reused. */
export type Stored<T> = {
  value: T
  /** When it was generated, as an ISO 8601 timestamp. */
  createdAt: string
}
