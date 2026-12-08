// What a summary contains. It mirrors the planned summary (Phase 7A, TD-003 `summaries`: section by
// section, then the whole document, with key points and terminology). Every piece of text is `Cited`:
// the server fills in the page and the quoted passage behind each `[S1]` (TD-005).

import type { Cited } from '../generated/types.ts'

export type SummarySection = {
  id: string
  title: string
  /** The pages the section covers, counting from 1. */
  firstPage: number
  lastPage: number
  summary: Cited
}

export type SummaryTerm = {
  id: string
  term: string
  meaning: Cited
}

export type SummaryContent = {
  /** What the whole document is about, in a short paragraph. */
  overview: Cited
  keyPoints: Cited[]
  sections: SummarySection[]
  terms: SummaryTerm[]
}
