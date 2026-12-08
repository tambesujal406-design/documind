// What a comparison of two documents contains (Phase 7B: a structured report from retrieval across
// both documents). "First" and "second" are the order the person chose. A citation may point into
// either document: each `Citation` says which one (TD-005).

import type { Cited } from '../generated/types.ts'

export type ComparisonRow = {
  id: string
  /** What is being compared ("Main subject"). */
  aspect: string
  first: Cited
  second: Cited
}

export type ComparisonContent = {
  overview: Cited
  /** What the two documents have in common. */
  similarities: Cited[]
  differences: ComparisonRow[]
  onlyInFirst: Cited[]
  onlyInSecond: Cited[]
}
