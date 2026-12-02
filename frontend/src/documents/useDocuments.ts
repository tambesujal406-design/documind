import { useCallback, useEffect, useState } from 'react'
import { fetchDocuments } from './mockData.ts'
import type { DocumentSummary } from './types.ts'

/** What the page knows about the document list right now. */
export type DocumentsState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; documents: DocumentSummary[] }

/** Load the document list when the page opens, and offer a way to load it again after a failure. */
export function useDocuments() {
  const [state, setState] = useState<DocumentsState>({ kind: 'loading' })
  // Changing this number runs the effect again, which is how "Try again" reloads the list.
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    fetchDocuments(controller.signal)
      .then((documents) => {
        if (controller.signal.aborted) return
        setState({ kind: 'ready', documents })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setState({ kind: 'error' })
      })

    // Leaving the page, or loading again, drops the old request so its late answer is ignored.
    return () => controller.abort()
  }, [attempt])

  const reload = useCallback(() => {
    setState({ kind: 'loading' })
    setAttempt((count) => count + 1)
  }, [])

  return { state, reload } as const
}
