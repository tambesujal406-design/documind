// Sample data so the documents screens can be built before the backend has an API for them.
// It is replaced by real requests in P3.5 and must not ship once the real API exists.
//
// Open the page with ?mock=empty, ?mock=error or ?mock=slow to see the other states:
//   ?mock=empty  an account with no documents
//   ?mock=error  the list fails to load
//   ?mock=slow   the list takes a few seconds to load (shows the loading skeleton)

import type { DocumentSummary } from './types.ts'

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MB = 1024 * 1024

/** An ISO timestamp for "this long ago", so the sample ages look right whenever the page is opened. */
const ago = (milliseconds: number) => new Date(Date.now() - milliseconds).toISOString()

const SAMPLE: readonly DocumentSummary[] = [
  {
    id: 'doc-1',
    displayName: 'Operating Systems Notes.pdf',
    sizeBytes: Math.round(2.4 * MB),
    pageCount: 86,
    status: 'ready',
    stage: null,
    progress: null,
    errorMessage: null,
    createdAt: ago(2 * HOUR),
  },
  {
    id: 'doc-2',
    displayName: 'Physics Chapter 7 - Waves and Oscillations.pdf',
    sizeBytes: Math.round(5.1 * MB),
    pageCount: 42,
    status: 'processing',
    stage: 'embed',
    progress: { done: 34, total: 120 },
    errorMessage: null,
    createdAt: ago(6 * MINUTE),
  },
  {
    id: 'doc-3',
    displayName: 'Annual Report 2025.pdf',
    sizeBytes: Math.round(12.8 * MB),
    pageCount: 214,
    status: 'ready',
    stage: null,
    progress: null,
    errorMessage: null,
    createdAt: ago(1 * DAY + 3 * HOUR),
  },
  {
    id: 'doc-4',
    displayName: 'Scanned Receipts Batch.pdf',
    sizeBytes: Math.round(8.7 * MB),
    pageCount: 12,
    status: 'failed',
    stage: 'extract',
    progress: null,
    errorMessage:
      'No text could be extracted. This looks like a scanned PDF, and reading scanned pages is planned for a later version.',
    createdAt: ago(3 * DAY),
  },
  {
    id: 'doc-5',
    displayName: 'Syllabus 2026.pdf',
    sizeBytes: 380 * 1024,
    pageCount: null,
    status: 'pending',
    stage: null,
    progress: null,
    errorMessage: null,
    createdAt: ago(40 * 1000),
  },
  {
    id: 'doc-6',
    displayName: 'Research Paper - Attention Models in Sequence Learning and Their Applications.pdf',
    sizeBytes: Math.round(1.1 * MB),
    pageCount: 18,
    status: 'ready',
    stage: null,
    progress: null,
    errorMessage: null,
    createdAt: ago(6 * DAY),
  },
  {
    id: 'doc-7',
    displayName: 'Lease Agreement.pdf',
    sizeBytes: 640 * 1024,
    pageCount: 9,
    status: 'ready',
    stage: null,
    progress: null,
    errorMessage: null,
    createdAt: ago(21 * DAY),
  },
  {
    id: 'doc-8',
    displayName: 'Data Structures Lecture 4.pdf',
    sizeBytes: Math.round(3.3 * MB),
    pageCount: 54,
    status: 'needs_reindex',
    stage: null,
    progress: null,
    errorMessage: null,
    createdAt: ago(65 * DAY),
  },
  {
    id: 'doc-9',
    displayName: 'Cell Biology Revision.pdf',
    sizeBytes: Math.round(4.6 * MB),
    pageCount: 1,
    status: 'processing',
    stage: 'extract',
    progress: null,
    errorMessage: null,
    createdAt: ago(1 * MINUTE),
  },
]

/** Wait for a while, or stop early (and reject) if the request is cancelled. */
function pause(milliseconds: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(new DOMException('Cancelled', 'AbortError'))
    const timer = window.setTimeout(resolve, milliseconds)
    signal?.addEventListener(
      'abort',
      () => {
        window.clearTimeout(timer)
        reject(new DOMException('Cancelled', 'AbortError'))
      },
      { once: true },
    )
  })
}

/** Stands in for `GET /documents`. Resolves with the sample list, or acts out one of the ?mock= cases. */
export async function fetchDocuments(signal?: AbortSignal): Promise<DocumentSummary[]> {
  const mode = new URLSearchParams(window.location.search).get('mock')

  await pause(mode === 'slow' ? 3000 : 350, signal)

  if (mode === 'error') throw new Error('Mock failure')
  if (mode === 'empty') return []
  return [...SAMPLE]
}
