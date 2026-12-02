// Sample data and a stand-in for the documents API, so the screens can be built and tried before
// the backend has an API for them. Everything here is replaced by real requests in P3.5, and this
// is the one file to delete then. It must not exist in a build that talks to a real backend.
//
// The list lives in memory, so a page reload starts again from the sample documents.
// The documents that come with the sample stay as they are. Only what you upload or retry moves.
//
// Add ?mock=... to the address (you can combine words with commas, e.g. ?mock=empty,fast):
//   empty  an account with no documents
//   error  the list fails to load
//   slow   the list takes a few seconds to load (shows the loading placeholders)
//   fast   uploads and processing run about ten times faster
//
// Rename a test PDF to act out other cases (the word can be anywhere in the name):
//   fail-temporary  fails while indexing with a temporary error, and Retry then works
//   fail-permanent  fails straight away because no text can be read, so Retry is not offered
//   encrypted       is refused by the server as password protected

import { UploadRejectedError } from './errors.ts'
import { LIMIT_MESSAGE, MAX_DOCUMENTS } from './uploadRules.ts'
import type { DocumentSummary, ProcessingStage, UploadResult } from './types.ts'

const SECOND = 1000
const MINUTE = 60 * SECOND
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
    retryable: false,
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
    retryable: false,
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
    retryable: false,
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
    retryable: false,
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
    retryable: false,
    createdAt: ago(40 * SECOND),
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
    retryable: false,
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
    retryable: false,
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
    retryable: false,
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
    retryable: false,
    createdAt: ago(1 * MINUTE),
  },
  {
    id: 'doc-10',
    displayName: 'History Essay Draft.pdf',
    sizeBytes: Math.round(0.9 * MB),
    pageCount: 15,
    status: 'failed',
    stage: 'embed',
    progress: { done: 18, total: 45 },
    errorMessage:
      'The AI service did not answer in time while indexing this document, even after 3 attempts. Trying again usually works.',
    retryable: true,
    createdAt: ago(4 * HOUR),
  },
]

const TEMPORARY_FAILURE =
  'The AI service did not answer in time while indexing this document, even after 3 attempts. Trying again usually works.'
const PERMANENT_FAILURE =
  'No text could be extracted. This looks like a scanned PDF, and reading scanned pages is planned for a later version.'

/** The ?mock= words in the address. */
function modes(): ReadonlySet<string> {
  const raw = new URLSearchParams(window.location.search).get('mock') ?? ''
  return new Set(
    raw
      .split(',')
      .map((word) => word.trim())
      .filter((word) => word !== ''),
  )
}

/** How long one processing step takes. */
const stepMilliseconds = () => (modes().has('fast') ? 120 : 1100)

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

/** How long a request takes, shorter with ?mock=fast. */
const latency = (normal: number) => (modes().has('fast') ? Math.round(normal / 10) : normal)

// ---------------------------------------------------------------------------------------------
// The in-memory "database"

let store: DocumentSummary[] | null = null
let counter = 0

function documents(): DocumentSummary[] {
  store ??= modes().has('empty') ? [] : SAMPLE.map((doc) => ({ ...doc }))
  return store
}

// ---------------------------------------------------------------------------------------------
// Pretend processing: pending, then extract, chunk, embed (with a counter), finalize, ready.

/** What will go wrong with a document, decided from its file name when it is uploaded. */
type Plan = { failAt: ProcessingStage | null; temporary: boolean }

const plans = new Map<string, Plan>()
const timers = new Map<string, number>()

function schedule(id: string): void {
  window.clearTimeout(timers.get(id))
  timers.set(
    id,
    window.setTimeout(() => advance(id), stepMilliseconds()),
  )
}

function stop(id: string): void {
  window.clearTimeout(timers.get(id))
  timers.delete(id)
}

/** Move one document forward by one small step, then schedule the next. */
function advance(id: string): void {
  const list = documents()
  const index = list.findIndex((doc) => doc.id === id)
  if (index < 0) {
    stop(id)
    plans.delete(id)
    return
  }

  const doc = list[index]
  const plan = plans.get(id) ?? { failAt: null, temporary: false }
  const update = (changes: Partial<DocumentSummary>) => {
    list[index] = { ...doc, ...changes }
  }
  const fail = (extra: Partial<DocumentSummary> = {}) => {
    update({
      ...extra,
      status: 'failed',
      retryable: plan.temporary,
      errorMessage: plan.temporary ? TEMPORARY_FAILURE : PERMANENT_FAILURE,
    })
    stop(id)
  }

  if (doc.status === 'pending') {
    update({ status: 'processing', stage: 'extract' })
  } else if (doc.stage === 'extract') {
    if (plan.failAt === 'extract') return fail()
    // Not a real page count: a number that depends on the file size, so each upload differs.
    update({ stage: 'chunk', pageCount: 8 + (doc.sizeBytes % 60) })
  } else if (doc.stage === 'chunk') {
    update({ stage: 'embed', progress: { done: 0, total: (doc.pageCount ?? 10) * 3 } })
  } else if (doc.stage === 'embed') {
    const total = doc.progress?.total ?? 30
    const done = Math.min(total, (doc.progress?.done ?? 0) + Math.ceil(total * 0.2))
    if (plan.failAt === 'embed' && done >= total * 0.4) return fail({ progress: { done, total } })
    update(done >= total ? { stage: 'finalize', progress: { done: total, total } } : { progress: { done, total } })
  } else {
    update({ status: 'ready', stage: null, progress: null })
    stop(id)
    plans.delete(id)
    return
  }

  schedule(id)
}

function planFor(fileName: string): Plan {
  const name = fileName.toLowerCase()
  if (name.includes('fail-permanent')) return { failAt: 'extract', temporary: false }
  if (name.includes('fail-temporary')) return { failAt: 'embed', temporary: true }
  return { failAt: null, temporary: false }
}

// ---------------------------------------------------------------------------------------------
// The stand-ins for the API calls (GET /documents, POST /documents, POST /documents/{id}/retry,
// DELETE /documents/{id}).

/**
 * Stands in for `GET /documents`. `background` is true for the quiet refreshes the page does while
 * documents are processing, which should not show the loading placeholders or take long.
 */
export async function fetchDocuments(signal?: AbortSignal, background = false): Promise<DocumentSummary[]> {
  const mode = modes()
  await pause(background ? 40 : mode.has('slow') ? 3000 : 350, signal)

  if (mode.has('error')) throw new Error('Mock failure')
  return documents().map((doc) => ({ ...doc }))
}

/** Stands in for `POST /documents`. */
export async function uploadDocument(file: File, signal?: AbortSignal): Promise<UploadResult> {
  await pause(latency(700), signal)

  if (file.name.toLowerCase().includes('encrypted')) {
    throw new UploadRejectedError('This PDF is password protected. Remove the password and upload it again.')
  }

  const list = documents()
  if (list.length >= MAX_DOCUMENTS) throw new UploadRejectedError(LIMIT_MESSAGE)

  // The real server compares a SHA-256 of the file. This stand-in compares the name and the size.
  const existing = list.find((doc) => doc.displayName === file.name && doc.sizeBytes === file.size)
  if (existing) return { kind: 'duplicate', document: { ...existing } }

  counter += 1
  const created: DocumentSummary = {
    id: `doc-new-${counter}`,
    displayName: file.name,
    sizeBytes: file.size,
    pageCount: null,
    status: 'pending',
    stage: null,
    progress: null,
    errorMessage: null,
    retryable: false,
    createdAt: new Date().toISOString(),
  }
  list.push(created)
  plans.set(created.id, planFor(file.name))
  schedule(created.id)
  return { kind: 'created', document: { ...created } }
}

/** Stands in for `POST /documents/{id}/retry`, which resumes a failed document from the stage it stopped at. */
export async function retryDocument(id: string): Promise<void> {
  await pause(latency(400))

  const list = documents()
  const index = list.findIndex((doc) => doc.id === id)
  if (index < 0) throw new Error('No such document')
  const doc = list[index]
  if (doc.status !== 'failed' || !doc.retryable) throw new Error('This document cannot be retried')

  const plan = plans.get(id)
  if (plan) plan.failAt = null
  list[index] = { ...doc, status: 'processing', errorMessage: null, retryable: false }
  schedule(id)
}

/** Stands in for `DELETE /documents/{id}`. Deleting something that is already gone is not an error. */
export async function deleteDocument(id: string): Promise<void> {
  await pause(latency(400))

  const list = documents()
  const index = list.findIndex((doc) => doc.id === id)
  if (index >= 0) list.splice(index, 1)
  stop(id)
  plans.delete(id)
}
