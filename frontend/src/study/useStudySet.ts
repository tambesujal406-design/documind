import { useCallback } from 'react'
import { createStudySet, fetchStudySet } from '../generated/generatedApi.ts'
import { useGenerated } from '../generated/useGenerated.ts'
import type { StudyMode } from '../router/route.ts'
import type { StudySets } from './types.ts'

/** One kind of study material for one document: the stored set if there is one, or a way to create it. */
export function useStudySet<M extends StudyMode>(documentId: string, mode: M) {
  const load = useCallback((signal: AbortSignal) => fetchStudySet(documentId, mode, signal), [documentId, mode])
  const create = useCallback((signal: AbortSignal) => createStudySet(documentId, mode, signal), [documentId, mode])
  return useGenerated<StudySets[M]>(load, create)
}
