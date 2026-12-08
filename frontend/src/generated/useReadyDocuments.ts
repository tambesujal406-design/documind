import { useDocuments } from '../documents/useDocuments.ts'
import type { DocumentSummary } from '../documents/types.ts'
import { DEFAULT_VIEW, selectDocuments } from '../documents/view.ts'

const READY_NEWEST_FIRST = { ...DEFAULT_VIEW, status: 'ready' } as const

/**
 * The document list for a screen that works on one or two Ready documents: the list's state (for the
 * loading and error views), the Ready documents newest first (for the choosers), and a way to find one
 * document by the id in the address, whatever its status.
 */
export function useReadyDocuments() {
  const { state, reload } = useDocuments()
  const ready = state.kind === 'ready' ? selectDocuments(state.documents, READY_NEWEST_FIRST) : []

  const find = (id: string | null): DocumentSummary | undefined =>
    state.kind === 'ready' && id !== null ? state.documents.find((candidate) => candidate.id === id) : undefined

  return { state, reload, ready, find } as const
}
