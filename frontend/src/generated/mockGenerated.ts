// A stand-in for the API that stores and generates summaries, comparisons and study sets, so those screens
// can be built and tried before the backend can read a PDF or call an AI model. Everything here is replaced
// by real requests in Phases 7 and 8 (TD-003 `summaries` and `study_sets`), and this is the one file to
// delete then, together with ../sample/. It must not exist in a build that talks to a real backend.
//
// Nothing here reads a PDF or calls an AI. The sample "Operating Systems Notes.pdf" has hand-written
// results that are already stored, so its screens open with content. Every other Ready document starts with
// nothing stored: creating a result takes a few seconds and gives a clearly-labelled sample. Whatever is
// created stays in memory until the page is reloaded.
//
// ?mock= words (see also ../mockSupport.ts, where `fast` makes everything about ten times quicker):
//   gen-fresh  nothing is stored yet, not even for the sample document
//   gen-flaky  the first attempt to create each result fails, and Try again then works

import { fetchDocuments } from '../documents/documentsApi.ts'
import type { DocumentSummary } from '../documents/types.ts'
import { latency, mockModes, pause } from '../mockSupport.ts'
import type { ComparisonContent } from '../compare/types.ts'
import { genericComparison, genericStudySets, genericSummary, type DocRef } from '../sample/genericContent.ts'
import { osStudySets, osSummary } from '../sample/osContent.ts'
import type { StudyMode } from '../router/route.ts'
import type { StudySets } from '../study/types.ts'
import type { SummaryContent } from '../summaries/types.ts'
import type { Stored } from './types.ts'

/** The sample document that has hand-written results. */
const SAMPLE_DOCUMENT_ID = 'doc-1'
const DAY = 86_400_000

const store = new Map<string, Stored<unknown>>()
const failedOnce = new Set<string>()

async function findDocument(documentId: string, signal?: AbortSignal): Promise<DocumentSummary> {
  const documents = await fetchDocuments(signal, true)
  const found = documents.find((document) => document.id === documentId)
  if (!found) throw new Error('No such document')
  return found
}

const refOf = (document: DocumentSummary): DocRef => ({
  id: document.id,
  name: document.displayName,
  pageCount: document.pageCount,
})

/** Look for a stored result. The sample document's own results are "stored" the first time anyone looks. */
async function load<T>(key: string, sample: (() => T) | null, signal?: AbortSignal): Promise<Stored<T> | null> {
  await pause(latency(400), signal)

  if (!store.has(key) && sample && !mockModes().has('gen-fresh')) {
    store.set(key, { value: sample(), createdAt: new Date(Date.now() - DAY).toISOString() })
  }
  const found = store.get(key)
  return found ? ({ ...found } as Stored<T>) : null
}

/** Make a result, keep it, and hand it back. */
async function create<T>(key: string, milliseconds: number, build: () => T, signal?: AbortSignal): Promise<Stored<T>> {
  await pause(latency(milliseconds), signal)

  if (mockModes().has('gen-flaky') && !failedOnce.has(key)) {
    failedOnce.add(key)
    throw new Error('Mock temporary failure')
  }

  const stored: Stored<T> = { value: build(), createdAt: new Date().toISOString() }
  store.set(key, stored)
  return { ...stored }
}

function requireReady(...documents: DocumentSummary[]) {
  if (documents.some((document) => document.status !== 'ready')) throw new Error('The document is not ready')
}

// ---------------------------------------------------------------------------------------------
// The stand-ins for the API calls (GET and POST /documents/{id}/summary, /compare, /study/{mode}).

export async function fetchSummary(documentId: string, signal?: AbortSignal): Promise<Stored<SummaryContent> | null> {
  const document = await findDocument(documentId, signal)
  const sample = documentId === SAMPLE_DOCUMENT_ID ? () => osSummary(document.id, document.displayName) : null
  return load(`summary:${documentId}`, sample, signal)
}

export async function createSummary(documentId: string, signal?: AbortSignal): Promise<Stored<SummaryContent>> {
  const document = await findDocument(documentId, signal)
  requireReady(document)
  const build = () =>
    documentId === SAMPLE_DOCUMENT_ID ? osSummary(document.id, document.displayName) : genericSummary(refOf(document))
  return create(`summary:${documentId}`, 2800, build, signal)
}

export async function fetchComparison(
  firstId: string,
  secondId: string,
  signal?: AbortSignal,
): Promise<Stored<ComparisonContent> | null> {
  await Promise.all([findDocument(firstId, signal), findDocument(secondId, signal)])
  return load(`compare:${firstId}|${secondId}`, null, signal)
}

export async function createComparison(
  firstId: string,
  secondId: string,
  signal?: AbortSignal,
): Promise<Stored<ComparisonContent>> {
  const [first, second] = await Promise.all([findDocument(firstId, signal), findDocument(secondId, signal)])
  requireReady(first, second)
  return create(`compare:${firstId}|${secondId}`, 3200, () => genericComparison(refOf(first), refOf(second)), signal)
}

export async function fetchStudySet<M extends StudyMode>(
  documentId: string,
  mode: M,
  signal?: AbortSignal,
): Promise<Stored<StudySets[M]> | null> {
  const document = await findDocument(documentId, signal)
  const sample = documentId === SAMPLE_DOCUMENT_ID ? () => osStudySets(document.id, document.displayName)[mode] : null
  return load(`study:${documentId}:${mode}`, sample, signal)
}

export async function createStudySet<M extends StudyMode>(
  documentId: string,
  mode: M,
  signal?: AbortSignal,
): Promise<Stored<StudySets[M]>> {
  const document = await findDocument(documentId, signal)
  requireReady(document)
  const build = () =>
    (documentId === SAMPLE_DOCUMENT_ID ? osStudySets(document.id, document.displayName) : genericStudySets(refOf(document)))[mode]
  return create(`study:${documentId}:${mode}`, 2000, build, signal)
}
