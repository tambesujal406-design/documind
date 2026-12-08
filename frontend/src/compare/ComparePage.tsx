import { useCallback, useState } from 'react'
import { ArrowLeftRight } from 'lucide-react'
import type { DocumentSummary } from '../documents/types.ts'
import type { DocumentsState } from '../documents/useDocuments.ts'
import { DocumentSelect } from '../generated/DocumentSelect.tsx'
import { GenerationView } from '../generated/GenerationView.tsx'
import { NotAvailable } from '../generated/NotAvailable.tsx'
import { SkeletonResult } from '../generated/Skeleton.tsx'
import { ToolLayout } from '../generated/ToolLayout.tsx'
import { createComparison, fetchComparison } from '../generated/generatedApi.ts'
import { useGenerated } from '../generated/useGenerated.ts'
import { useOpenSource, type SourceController } from '../generated/useOpenSource.ts'
import { useReadyDocuments } from '../generated/useReadyDocuments.ts'
import { Link } from '../router/Link.tsx'
import { navigate } from '../router/navigate.ts'
import { usePageTitle } from '../usePageTitle.ts'
import { ComparisonView } from './ComparisonView.tsx'

type Pair = readonly [string, string]

const CHOOSER_ROUTE = { name: 'compare', documentIds: null } as const

/** The comparison of two documents: asks the server for a stored one, and offers to create it when there is none. */
function ComparisonBody({ first, second, source }: { first: DocumentSummary; second: DocumentSummary; source: SourceController }) {
  const load = useCallback((signal: AbortSignal) => fetchComparison(first.id, second.id, signal), [first.id, second.id])
  const create = useCallback((signal: AbortSignal) => createComparison(first.id, second.id, signal), [first.id, second.id])
  const { state, start, reload } = useGenerated(load, create)

  return (
    <GenerationView
      state={state}
      noun="comparison"
      icon={ArrowLeftRight}
      idleTitle="No comparison yet"
      idleText="Create a comparison to see what these two documents share, where they differ, and what only one of them covers. Each statement points to its page, in either document."
      createLabel="Create comparison"
      workingText="Comparing the two documents…"
      onCreate={start}
      onReload={reload}
    >
      {(stored) => (
        <ComparisonView comparison={stored.value} firstName={first.displayName} secondName={second.displayName} source={source} />
      )}
    </GenerationView>
  )
}

/** What the screen says in place of a result: waiting for the list, a failed list, too few documents, or "choose two". */
function Prompt({ listState, onReload, readyCount, samePicked }: {
  listState: DocumentsState
  onReload: () => void
  readyCount: number
  samePicked: boolean
}) {
  if (listState.kind === 'loading') {
    return (
      <div aria-busy="true">
        <p role="status" className="sr-only">
          Loading documents…
        </p>
        <SkeletonResult />
      </div>
    )
  }

  if (listState.kind === 'error') {
    return (
      <section role="alert" className="rounded-card border border-bad/30 bg-bad-soft p-6 text-bad-ink">
        <h2 className="font-display text-xl font-semibold">Couldn’t load your documents</h2>
        <p className="mt-1 text-sm">Something went wrong while loading the list.</p>
        <button
          type="button"
          onClick={onReload}
          className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
        >
          Try again
        </button>
      </section>
    )
  }

  if (readyCount < 2) {
    return (
      <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
          <ArrowLeftRight className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="font-display text-xl font-semibold text-ink">You need two documents to compare</h2>
        <p className="max-w-md text-ink-soft">
          {listState.documents.length > readyCount
            ? 'Some of your documents are still being prepared. A document can be compared once it is Ready, and you need two of them.'
            : 'Upload two PDFs first. Once both are Ready you can compare them here.'}
        </p>
        <Link
          to={{ name: 'documents' }}
          className="mt-2 inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
        >
          Go to Documents
        </Link>
      </section>
    )
  }

  return (
    <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
        <ArrowLeftRight className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="font-display text-xl font-semibold text-ink">Choose two documents to compare</h2>
      <p className="max-w-md text-ink-soft">
        Pick a first and a second document above. You get what they share, where they differ and what only one of them covers.
      </p>
      <p role="status" className="text-sm font-medium text-ink empty:hidden">
        {samePicked ? 'Choose two different documents.' : ''}
      </p>
    </section>
  )
}

type ScreenProps = {
  /** The pair in the address, or null before both are chosen. */
  routeIds: Pair | null
  listState: DocumentsState
  onReload: () => void
  choices: readonly DocumentSummary[]
  /** The two documents in the address, once the list has arrived and both are Ready. */
  pair: { first: DocumentSummary; second: DocumentSummary } | null
}

/**
 * The frame stays in place when a document is chosen (so the drop-downs keep keyboard focus). Choosing
 * two different documents moves to the address for that pair. Until then, what has been picked is kept
 * here, and it is dropped as soon as the address changes by any other means (Back, a link).
 */
function CompareScreen({ routeIds, listState, onReload, choices, pair }: ScreenProps) {
  const routeKey = routeIds ? `${routeIds[0]}|${routeIds[1]}` : ''
  const source = useOpenSource(routeKey)
  const [draft, setDraft] = useState<{ from: string; ids: Pair } | null>(null)

  const picked: Pair = draft && draft.from === routeKey ? draft.ids : (routeIds ?? ['', ''])

  const pick = (position: 0 | 1, documentId: string) => {
    const next: Pair = position === 0 ? [documentId, picked[1]] : [picked[0], documentId]
    source.close()

    if (next[0] !== '' && next[1] !== '' && next[0] !== next[1]) {
      setDraft(null)
      navigate({ name: 'compare', documentIds: next })
    } else {
      setDraft({ from: routeKey, ids: next })
    }
  }

  const samePicked = picked[0] !== '' && picked[0] === picked[1]
  // The result is shown only while what the drop-downs say is exactly the pair in the address.
  const shown =
    routeIds !== null && picked[0] === routeIds[0] && picked[1] === routeIds[1] && !samePicked ? pair : null

  return (
    <ToolLayout
      title="Compare"
      source={source}
      controls={
        <>
          <DocumentSelect
            id="compare-first"
            label="First document"
            visibleLabel
            value={picked[0]}
            choices={choices}
            onChange={(documentId) => pick(0, documentId)}
          />
          <DocumentSelect
            id="compare-second"
            label="Second document"
            visibleLabel
            value={picked[1]}
            choices={choices}
            onChange={(documentId) => pick(1, documentId)}
          />
        </>
      }
    >
      {shown ? (
        <ComparisonBody key={routeKey} first={shown.first} second={shown.second} source={source} />
      ) : (
        <Prompt listState={listState} onReload={onReload} readyCount={choices.length} samePicked={samePicked} />
      )}
    </ToolLayout>
  )
}

/**
 * The Compare screen: two documents, chosen with the two drop-downs and kept in the address
 * (`/compare/<first>/<second>`) so a comparison can be bookmarked. The order matters, because
 * "first" and "second" are the sides of the report.
 */
export function ComparePage({ documentIds }: { documentIds: Pair | null }) {
  const { state, reload, ready, find } = useReadyDocuments()
  const first = find(documentIds ? documentIds[0] : null)
  const second = find(documentIds ? documentIds[1] : null)

  usePageTitle(first && second && first.id !== second.id ? `Compare ${first.displayName} and ${second.displayName}` : 'Compare')

  // Two different documents are named in the address and the list has arrived: both must exist and be Ready.
  if (documentIds !== null && state.kind === 'ready' && documentIds[0] !== documentIds[1]) {
    const problems = [
      { subject: 'The first document', doc: first },
      { subject: 'The second document', doc: second },
    ]
    for (const { subject, doc } of problems) {
      if (!doc) return <NotAvailable reason="missing" doing="compare" subject={subject} chooserRoute={CHOOSER_ROUTE} />
      if (doc.status !== 'ready') return <NotAvailable reason="not-ready" doing="compare" subject={subject} chooserRoute={CHOOSER_ROUTE} />
    }
  }

  const pair = first && second && first.status === 'ready' && second.status === 'ready' ? { first, second } : null

  return <CompareScreen routeIds={documentIds} listState={state} onReload={reload} choices={ready} pair={pair} />
}
