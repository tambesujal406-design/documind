import { useCallback, useRef, useState, type ChangeEvent } from 'react'
import { FileText, Search, Upload } from 'lucide-react'
import { DeleteDialog } from './DeleteDialog.tsx'
import { deleteDocument, retryDocument } from './documentsApi.ts'
import { DocumentCard } from './DocumentCard.tsx'
import { formatBytes } from './format.ts'
import { Notices } from './Notices.tsx'
import { STATUS_LABEL, STATUS_ORDER } from './status.ts'
import type { DocumentSummary } from './types.ts'
import { MAX_FILE_BYTES, shortName } from './uploadRules.ts'
import { useDocuments } from './useDocuments.ts'
import { useFileDrop } from './useFileDrop.ts'
import { useNotices } from './useNotices.ts'
import { useUploads } from './useUploads.ts'
import { usePageTitle } from '../usePageTitle.ts'
import {
  DEFAULT_VIEW,
  isFiltering,
  selectDocuments,
  type DocumentView,
  type SortKey,
  type StatusFilter,
} from './view.ts'

const SORT_OPTIONS: readonly { value: SortKey; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name (A to Z)' },
  { value: 'size', label: 'Largest first' },
]

const CONTROL =
  'rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:bg-sunken'

const PRIMARY_BUTTON =
  'inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover'

// grid-cols-1 (not the default auto column) lets a long file name shrink and be cut off instead of widening the page.
const GRID = 'grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3'

/** Placeholder cards shown while the list loads, so the page does not jump when it arrives. */
function LoadingList() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading documents…
      </p>
      <ul className={GRID} aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => (
          <li
            key={index}
            className="h-36 rounded-card border border-line bg-surface p-4 motion-safe:animate-pulse"
          >
            <div className="flex gap-3">
              <div className="h-10 w-10 shrink-0 rounded-xl bg-sunken" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-3/4 rounded bg-sunken" />
                <div className="h-3 w-1/2 rounded bg-sunken" />
              </div>
            </div>
            <div className="mt-5 h-5 w-20 rounded-full bg-sunken" />
          </li>
        ))}
      </ul>
    </div>
  )
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <section role="alert" className="rounded-card border border-bad/30 bg-bad-soft p-6 text-bad-ink">
      <h2 className="font-display text-xl font-semibold">Couldn’t load your documents</h2>
      <p className="mt-1 max-w-prose text-sm">
        Something went wrong while loading the list. Your documents themselves are not affected.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
      >
        Try again
      </button>
    </section>
  )
}

/** Shown when there are no documents at all. */
function EmptyLibrary({ onUpload }: { onUpload: () => void }) {
  return (
    <section
      aria-labelledby="empty-title"
      className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center shadow-card"
    >
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
        <FileText className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 id="empty-title" className="font-display text-xl font-semibold text-ink">
        No documents yet
      </h2>
      <p className="max-w-md text-ink-soft">
        Upload a PDF to ask it questions, get summaries and study from it. You can also drop a PDF
        anywhere on this page.
      </p>
      <button type="button" onClick={onUpload} className={`${PRIMARY_BUTTON} mt-2`}>
        <Upload className="h-4 w-4" aria-hidden="true" />
        Upload PDF
      </button>
    </section>
  )
}

/** Shown when a search or filter hides every document. */
function NoMatches({ onClear }: { onClear: () => void }) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
      <h2 className="font-display text-xl font-semibold text-ink">No documents match</h2>
      <p className="max-w-md text-ink-soft">Try a different name, or show every status again.</p>
      <button type="button" onClick={onClear} className={`${CONTROL} font-medium`}>
        Clear search and filter
      </button>
    </section>
  )
}

/** The search box, status filter and sort, above the list. */
function Toolbar({ view, onChange }: { view: DocumentView; onChange: (next: DocumentView) => void }) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <label className="relative block min-w-0 flex-1">
        <span className="sr-only">Search documents by name</span>
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint"
          aria-hidden="true"
        />
        <input
          type="search"
          value={view.query}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange({ ...view, query: event.target.value })}
          placeholder="Search by name"
          className={`${CONTROL} w-full pl-9 placeholder:text-ink-faint`}
        />
      </label>

      <div className="flex gap-3">
        <label className="min-w-0 flex-1 sm:flex-none">
          <span className="sr-only">Filter by status</span>
          <select
            value={view.status}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onChange({ ...view, status: event.target.value as StatusFilter })
            }
            className={`${CONTROL} w-full`}
          >
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABEL[status]}
              </option>
            ))}
          </select>
        </label>

        <label className="min-w-0 flex-1 sm:flex-none">
          <span className="sr-only">Sort documents</span>
          <select
            value={view.sort}
            onChange={(event: ChangeEvent<HTMLSelectElement>) =>
              onChange({ ...view, sort: event.target.value as SortKey })
            }
            className={`${CONTROL} w-full`}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  )
}

type LibraryProps = {
  documents: DocumentSummary[]
  onRetry: (id: string) => Promise<void>
  onDelete: (doc: DocumentSummary) => void
}

/** The toolbar and the cards, for when there is at least one document. */
function Library({ documents, onRetry, onDelete }: LibraryProps) {
  const [view, setView] = useState<DocumentView>(DEFAULT_VIEW)
  const shown = selectDocuments(documents, view)
  const filtering = isFiltering(view)

  const count = filtering
    ? `${shown.length} of ${documents.length} documents`
    : `${documents.length} ${documents.length === 1 ? 'document' : 'documents'}`

  return (
    <div className="flex flex-col gap-4">
      <Toolbar view={view} onChange={setView} />
      <p aria-live="polite" className="text-sm text-ink-soft">
        {count}
      </p>

      {shown.length === 0 ? (
        <NoMatches onClear={() => setView({ ...view, query: '', status: 'all' })} />
      ) : (
        <section aria-labelledby="list-title">
          <h2 id="list-title" className="sr-only">
            Your documents
          </h2>
          <ul className={GRID}>
            {shown.map((doc) => (
              <li key={doc.id}>
                <DocumentCard doc={doc} onRetry={onRetry} onDelete={onDelete} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

/** A cover shown while a file is dragged over the page. It is only a picture: the drop itself is caught by the window. */
function DropCover() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-canvas/80 p-6 backdrop-blur-sm"
    >
      <div className="flex flex-col items-center gap-3 rounded-card border-2 border-dashed border-brand bg-surface px-10 py-12 text-center shadow-card">
        <Upload className="h-8 w-8 text-brand-strong" aria-hidden="true" />
        <p className="font-display text-xl font-semibold text-ink">Drop PDFs to upload</p>
        <p className="text-sm text-ink-soft">PDF, up to {formatBytes(MAX_FILE_BYTES)} each</p>
      </div>
    </div>
  )
}

/**
 * The Documents screen: the heading and Upload button, messages, and the list in whichever state it
 * is in, plus the drag-and-drop cover and the "Delete this document?" question.
 */
export function DocumentsPage() {
  usePageTitle('Documents')
  const { state, reload, refresh } = useDocuments()
  const { notices, notify, dismiss } = useNotices()
  const documentCount = state.kind === 'ready' ? state.documents.length : 0
  const { uploading, addFiles } = useUploads({ documentCount, refresh, notify })
  const dragging = useFileDrop((files) => void addFiles(files))

  const pickerRef = useRef<HTMLInputElement>(null)
  const openPicker = useCallback(() => pickerRef.current?.click(), [])

  const [toDelete, setToDelete] = useState<DocumentSummary | null>(null)
  const [deleting, setDeleting] = useState(false)

  const retry = useCallback(
    async (id: string) => {
      try {
        await retryDocument(id)
        await refresh()
      } catch {
        notify('error', 'Could not retry that document. Please try again in a moment.')
      }
    },
    [notify, refresh],
  )

  const confirmDelete = useCallback(
    async (doc: DocumentSummary) => {
      setDeleting(true)
      try {
        await deleteDocument(doc.id)
        await refresh()
        notify('info', `Deleted “${shortName(doc.displayName)}”.`)
      } catch {
        notify('error', `Could not delete “${shortName(doc.displayName)}”. Please try again.`)
      } finally {
        setDeleting(false)
        setToDelete(null)
      }
    },
    [notify, refresh],
  )

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Documents
          </h1>
          <p className="max-w-prose text-ink-soft">Understand Documents. Discover Intelligence.</p>
        </div>
        <div className="flex flex-col items-start gap-1.5 sm:items-end">
          <button type="button" onClick={openPicker} className={PRIMARY_BUTTON}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Upload PDF
          </button>
          <p className="text-xs text-ink-soft">PDF, up to {formatBytes(MAX_FILE_BYTES)} each</p>
        </div>
        <input
          ref={pickerRef}
          type="file"
          hidden
          multiple
          accept=".pdf,application/pdf"
          aria-label="Choose PDF files to upload"
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const files = Array.from(event.target.files ?? [])
            // Clearing the value lets the same file be chosen again straight afterwards.
            event.target.value = ''
            if (files.length > 0) void addFiles(files)
          }}
        />
      </div>

      <div className="mt-6 flex flex-col gap-2">
        <Notices notices={notices} onDismiss={dismiss} />
        {uploading > 0 && (
          <p role="status" className="text-sm text-ink-soft">
            Uploading {uploading} {uploading === 1 ? 'file' : 'files'}…
          </p>
        )}
      </div>

      <div className="mt-6">
        {state.kind === 'loading' && <LoadingList />}
        {state.kind === 'error' && <LoadError onRetry={reload} />}
        {state.kind === 'ready' &&
          (state.documents.length === 0 ? (
            <EmptyLibrary onUpload={openPicker} />
          ) : (
            <Library documents={state.documents} onRetry={retry} onDelete={setToDelete} />
          ))}
      </div>

      {dragging && <DropCover />}
      <DeleteDialog
        doc={toDelete}
        busy={deleting}
        onCancel={() => setToDelete(null)}
        onConfirm={(doc) => void confirmDelete(doc)}
      />
    </>
  )
}
