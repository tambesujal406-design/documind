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
  /** The step a processing document is on, or the step a failed one stopped at. Null otherwise. */
  stage: ProcessingStage | null
  /** Passages indexed so far, out of the total. Only known during the `embed` stage. */
  progress: { done: number; total: number } | null
  /** A readable reason, only for failed documents. It never contains text from the document (TD-006). */
  errorMessage: string | null
  /**
   * For failed documents: true when trying again can help (a temporary problem such as a rate limit),
   * false when the file itself is the problem (corrupt, encrypted, no text), as in TD-007.
   * Meaningless for other statuses.
   */
  retryable: boolean
  /** When it was uploaded, as an ISO 8601 timestamp. */
  createdAt: string
}

/**
 * What an upload returns. Uploading a file that is already in the library creates nothing
 * and hands back the existing document (TD-006, same SHA-256 per person).
 */
export type UploadResult =
  | { kind: 'created'; document: DocumentSummary }
  | { kind: 'duplicate'; document: DocumentSummary }
