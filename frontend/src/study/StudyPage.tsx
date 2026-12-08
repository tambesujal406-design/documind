import { GraduationCap } from 'lucide-react'
import type { DocumentSummary } from '../documents/types.ts'
import type { DocumentsState } from '../documents/useDocuments.ts'
import { DocumentChooser } from '../generated/DocumentChooser.tsx'
import { DocumentSelect } from '../generated/DocumentSelect.tsx'
import { NotAvailable } from '../generated/NotAvailable.tsx'
import { ToolLayout } from '../generated/ToolLayout.tsx'
import { ToolLoading } from '../generated/ToolLoading.tsx'
import { useOpenSource } from '../generated/useOpenSource.ts'
import { useReadyDocuments } from '../generated/useReadyDocuments.ts'
import { Link } from '../router/Link.tsx'
import { navigate } from '../router/navigate.ts'
import { STUDY_MODES, type StudyMode } from '../router/route.ts'
import { usePageTitle } from '../usePageTitle.ts'
import { MODES } from './modes.ts'
import { StudyBody } from './StudyBody.tsx'

const CHOOSER_ROUTE = { name: 'study', documentId: null, mode: null } as const

function ChooseDocument({ state, onReload }: { state: DocumentsState; onReload: () => void }) {
  return (
    <DocumentChooser
      state={state}
      onReload={onReload}
      title="Study mode"
      intro="Choose a document to study. Practise with a quiz, flashcards and exam questions, or read short revision notes, all made from that document, with a page for every answer."
      icon={GraduationCap}
      emptyTitle="Nothing to study yet"
      emptyText={(someStillPreparing) =>
        someStillPreparing
          ? 'Your documents are still being prepared. A document can be studied once it is Ready.'
          : 'Upload a PDF first. Once it is Ready you can study it here.'
      }
      listLabel="Documents you can study"
      actionLabel="Study"
      routeFor={(documentId) => ({ name: 'study', documentId, mode: null })}
    />
  )
}

/** The four kinds of material, as links, so each has its own address. The current one is marked. */
function ModeTabs({ documentId, mode }: { documentId: string; mode: StudyMode }) {
  return (
    <nav aria-label="Kind of study material">
      <ul className="flex flex-wrap gap-2">
        {STUDY_MODES.map((candidate) => {
          const { label, icon: Icon } = MODES[candidate]
          const current = candidate === mode

          return (
            <li key={candidate}>
              <Link
                to={{ name: 'study', documentId, mode: candidate }}
                aria-current={current ? 'page' : undefined}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                  current
                    ? 'border-brand bg-brand text-brand-fg'
                    : 'border-line bg-surface text-ink hover:bg-sunken'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

type ScreenProps = {
  doc: DocumentSummary
  /** Every Ready document, for the switcher at the top. */
  choices: readonly DocumentSummary[]
  mode: StudyMode
}

/**
 * The frame, the document drop-down and the tabs stay in place when either changes (so keyboard focus
 * stays where it was); only the material below starts afresh, because it is keyed by document and kind.
 */
function StudyScreen({ doc, choices, mode }: ScreenProps) {
  const source = useOpenSource(`${doc.id}:${mode}`)

  return (
    <ToolLayout
      title="Study mode"
      source={source}
      controls={
        <DocumentSelect
          id="study-document"
          label="Document to study"
          value={doc.id}
          choices={choices}
          onChange={(documentId) => navigate({ name: 'study', documentId, mode })}
        />
      }
    >
      <ModeTabs documentId={doc.id} mode={mode} />
      <StudyBody key={`${doc.id}:${mode}`} documentId={doc.id} mode={mode} source={source} />
    </ToolLayout>
  )
}

/**
 * The Study mode screen. With no document in the address it asks which one to study. With one, it shows
 * the kind of material named in the address (the quiz when none is named), if the document is Ready.
 */
export function StudyPage({ documentId, mode }: { documentId: string | null; mode: StudyMode | null }) {
  const { state, reload, ready, find } = useReadyDocuments()
  const doc = find(documentId)
  const activeMode: StudyMode = mode ?? 'quiz'

  usePageTitle(doc ? `${MODES[activeMode].label} · ${doc.displayName}` : 'Study mode')

  if (documentId === null) return <ChooseDocument state={state} onReload={reload} />

  // A document is named in the address, but the list has not arrived (or could not load) yet.
  if (state.kind === 'loading') return <ToolLoading title="Study mode" />
  if (state.kind === 'error') return <ChooseDocument state={state} onReload={reload} />

  if (!doc) return <NotAvailable reason="missing" doing="study" chooserRoute={CHOOSER_ROUTE} />
  if (doc.status !== 'ready') return <NotAvailable reason="not-ready" doing="study" chooserRoute={CHOOSER_ROUTE} />

  return <StudyScreen doc={doc} choices={ready} mode={activeMode} />
}
