import type { DocumentStatus, DocumentSummary } from './types.ts'

/** Which documents to show: everything, or only one status. */
export type StatusFilter = 'all' | DocumentStatus

export type SortKey = 'newest' | 'oldest' | 'name' | 'size'

/** What the person has typed or chosen in the toolbar. */
export type DocumentView = {
  query: string
  status: StatusFilter
  sort: SortKey
}

export const DEFAULT_VIEW: DocumentView = { query: '', status: 'all', sort: 'newest' }

const COMPARE: Record<SortKey, (a: DocumentSummary, b: DocumentSummary) => number> = {
  newest: (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  oldest: (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt),
  name: (a, b) => a.displayName.localeCompare(b.displayName, 'en', { sensitivity: 'base', numeric: true }),
  size: (a, b) => b.sizeBytes - a.sizeBytes,
}

/** Apply the search, the status filter and the sort. Returns a new array and leaves the input alone. */
export function selectDocuments(
  documents: readonly DocumentSummary[],
  view: DocumentView,
): DocumentSummary[] {
  const needle = view.query.trim().toLowerCase()

  return documents
    .filter((doc) => view.status === 'all' || doc.status === view.status)
    .filter((doc) => needle === '' || doc.displayName.toLowerCase().includes(needle))
    .sort(COMPARE[view.sort])
}

/** True when a search or a status filter is hiding some documents. (The sort never hides anything.) */
export function isFiltering(view: DocumentView): boolean {
  return view.query.trim() !== '' || view.status !== 'all'
}
