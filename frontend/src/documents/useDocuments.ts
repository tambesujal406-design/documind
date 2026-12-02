import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchDocuments } from './documentsApi.ts'
import type { DocumentSummary } from './types.ts'

/** What the page knows about the document list right now. */
export type DocumentsState =
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'ready'; documents: DocumentSummary[] }

/** How often to look again while some document is still being processed. */
const POLL_MILLISECONDS = 1500

/**
 * Load the document list when the page opens, and keep it fresh:
 * - `reload` loads it again from scratch (the "Try again" button),
 * - `refresh` loads it quietly, keeping what is on screen (used after an upload, a retry or a delete),
 * - while any document is queued or processing the list refreshes by itself every second or two.
 * (TD-007 plans TanStack Query for this once the real API exists. A small timer does the job until then.)
 */
export function useDocuments() {
  const [state, setState] = useState<DocumentsState>({ kind: 'loading' })
  // Changing this number runs the first effect again, which is how "Try again" reloads the list.
  const [attempt, setAttempt] = useState(0)
  const quietRequest = useRef<AbortController | null>(null)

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

  const refresh = useCallback(async () => {
    // Only the newest quiet request counts, so an old, slow answer cannot overwrite a newer one.
    quietRequest.current?.abort()
    const controller = new AbortController()
    quietRequest.current = controller

    try {
      const documents = await fetchDocuments(controller.signal, true)
      if (controller.signal.aborted) return
      setState((current) => (current.kind === 'loading' ? current : { kind: 'ready', documents }))
    } catch {
      // A quiet refresh that fails keeps what is on screen. The next one tries again.
    }
  }, [])

  const busy =
    state.kind === 'ready' &&
    state.documents.some((doc) => doc.status === 'pending' || doc.status === 'processing')

  useEffect(() => {
    if (!busy) return
    const timer = window.setInterval(() => {
      void refresh()
    }, POLL_MILLISECONDS)
    return () => window.clearInterval(timer)
  }, [busy, refresh])

  useEffect(() => {
    // `quietRequest` is a plain holder, not a page element, so reading it when the page closes is intended.
    const holder = quietRequest
    return () => holder.current?.abort()
  }, [])

  return { state, reload, refresh } as const
}
