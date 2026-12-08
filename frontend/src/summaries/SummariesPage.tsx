import { useCallback } from 'react'
import { ListChecks } from 'lucide-react'
import type { DocumentSummary } from '../documents/types.ts'
import type { DocumentsState } from '../documents/useDocuments.ts'
import { DocumentChooser } from '../generated/DocumentChooser.tsx'
import { DocumentSelect } from '../generated/DocumentSelect.tsx'
import { GenerationView } from '../generated/GenerationView.tsx'
import { NotAvailable } from '../generated/NotAvailable.tsx'
import { ToolLayout } from '../generated/ToolLayout.tsx'
import { ToolLoading } from '../generated/ToolLoading.tsx'
import { createSummary, fetchSummary } from '../generated/generatedApi.ts'
import { useGenerated } from '../generated/useGenerated.ts'
import { useOpenSource, type SourceController } from '../generated/useOpenSource.ts'
import { useReadyDocuments } from '../generated/useReadyDocuments.ts'
import { navigate } from '../router/navigate.ts'
import { usePageTitle } from '../usePageTitle.ts'
import { SummaryView } from './SummaryView.tsx'

const CHOOSER_ROUTE = { name: 'summaries', documentId: null } as const

function ChooseDocument({ state, onReload }: { state: DocumentsState; onReload: () => void }) {
  return (
    <DocumentChooser
      state={state}
      onReload={onReload}
      title="Summaries"
      intro="Choose a document to summarise. You get an overview, the key points, a summary of each section and the terms it uses, and every statement points to the page it came from."
      icon={ListChecks}
      emptyTitle="Nothing to summarise yet"
      emptyText={(someStillPreparing) =>
        someStillPreparing
          ? 'Your documents are still being prepared. A document can be summarised once it is Ready.'
          : 'Upload a PDF first. Once it is Ready you can summarise it here.'
      }
      listLabel="Documents you can summarise"
      actionLabel="Summarise"
      routeFor={(documentId) => ({ name: 'summaries', documentId })}
    />
  )
}

/** The summary of one document: asks the server for a stored one, and offers to create it when there is none. */
function SummaryBody({ documentId, source }: { documentId: string; source: SourceController }) {
  const load = useCallback((signal: AbortSignal) => fetchSummary(documentId, signal), [documentId])
  const create = useCallback((signal: AbortSignal) => createSummary(documentId, signal), [documentId])
  const { state, start, reload } = useGenerated(load, create)

  return (
    <GenerationView
      state={state}
      noun="summary"
      icon={ListChecks}
      idleTitle="No summary yet"
      idleText="Create a summary to get an overview, the key points, a short summary of each section and the terms this document uses. Each statement points to its page."
      createLabel="Create summary"
      workingText="Writing the summary…"
      onCreate={start}
      onReload={reload}
    >
      {(stored) => <SummaryView summary={stored.value} source={source} />}
    </GenerationView>
  )
}

type ScreenProps = {
  doc: DocumentSummary
  /** Every Ready document, for the switcher at the top. */
  choices: readonly DocumentSummary[]
}

/**
 * The frame stays in place when another document is chosen (so the drop-down keeps keyboard focus);
 * only the summary below it starts afresh, because it is keyed by the document.
 */
function SummaryScreen({ doc, choices }: ScreenProps) {
  const source = useOpenSource(doc.id)

  return (
    <ToolLayout
      title="Summaries"
      source={source}
      controls={
        <DocumentSelect
          id="summary-document"
          label="Document to summarise"
          value={doc.id}
          choices={choices}
          onChange={(documentId) => navigate({ name: 'summaries', documentId })}
        />
      }
    >
      <SummaryBody key={doc.id} documentId={doc.id} source={source} />
    </ToolLayout>
  )
}

/**
 * The Summaries screen. With no document in the address it asks which one to summarise. With one, it
 * shows that document's summary, if the document is Ready.
 */
export function SummariesPage({ documentId }: { documentId: string | null }) {
  const { state, reload, ready, find } = useReadyDocuments()
  const doc = find(documentId)

  usePageTitle(doc ? `Summary of ${doc.displayName}` : 'Summaries')

  if (documentId === null) return <ChooseDocument state={state} onReload={reload} />

  // A document is named in the address, but the list has not arrived (or could not load) yet.
  if (state.kind === 'loading') return <ToolLoading title="Summaries" />
  if (state.kind === 'error') return <ChooseDocument state={state} onReload={reload} />

  if (!doc) return <NotAvailable reason="missing" doing="summarise" chooserRoute={CHOOSER_ROUTE} />
  if (doc.status !== 'ready') return <NotAvailable reason="not-ready" doing="summarise" chooserRoute={CHOOSER_ROUTE} />

  return <SummaryScreen doc={doc} choices={ready} />
}
