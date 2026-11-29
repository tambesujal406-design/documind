// The shapes the documents screens work with. They mirror the planned API (TD-003 and TD-007),
// so when the real API arrives in Phase 3 only the data source changes, not the screens.

/**
 * Where a document is in its life (the list in TD-007). `deleting` is not here:
 * a document being deleted disappears from the list straight away (TD-006).
 */
export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed' | 'needs_reindex'

/** The steps of processing one PDF (TD-007). */
export type ProcessingStage = 'extract' | 'chunk' | 'embed' | 'finalize'

/** What the document list needs to know about one document. */
export type DocumentSummary = {
  id: string
  /** The file name the person uploaded. Only ever shown, never used to build a path (TD-006). */
  displayName: string
  sizeBytes: number
  /** Known once the PDF has been opened, so null while it is still queued. */
  pageCount: number | null
  status: DocumentStatus
  /** The step a processing document is on. Null when it is not processing. */
  stage: ProcessingStage | null
  /** Passages indexed so far, out of the total. Only known during the `embed` stage. */
  progress: { done: number; total: number } | null
  /** A readable reason, only for failed documents. It never contains text from the document (TD-006). */
  errorMessage: string | null
  /** When it was uploaded, as an ISO 8601 timestamp. */
  createdAt: string
}
