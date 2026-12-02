import { FileText } from 'lucide-react'
import { formatAge, formatBytes, formatPages } from './format.ts'
import { StatusBadge } from './StatusBadge.tsx'
import type { DocumentSummary, ProcessingStage } from './types.ts'

const STAGE_LABEL: Record<ProcessingStage, string> = {
  extract: 'Reading the pages',
  chunk: 'Splitting into passages',
  embed: 'Indexing passages',
  finalize: 'Finishing up',
}

/** Progress while a document is processing. With no count yet it shows a pulsing, unfilled-looking bar. */
function ProcessingProgress({ doc }: { doc: DocumentSummary }) {
  const stage = doc.stage ?? 'extract'
  const progress = doc.progress
  const percent =
    progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : null

  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-xs text-ink-soft">
        <span>
          {STAGE_LABEL[stage]}
          {progress ? ` (${progress.done} of ${progress.total})` : ''}
        </span>
        {percent !== null && <span>{percent}%</span>}
      </div>
      <div
        role="progressbar"
        aria-label={`Processing ${doc.displayName}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent ?? undefined}
        aria-valuetext={percent === null ? STAGE_LABEL[stage] : undefined}
        className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-sunken"
      >
        <div
          className={`h-full rounded-full bg-brand ${percent === null ? 'w-1/3 motion-safe:animate-pulse' : ''}`}
          style={percent === null ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  )
}

/** The extra line under the header, which depends on the status. Ready documents have none. */
function StatusDetail({ doc }: { doc: DocumentSummary }) {
  switch (doc.status) {
    case 'processing':
      return <ProcessingProgress doc={doc} />
    case 'pending':
      return <p className="text-sm text-ink-soft">Waiting in the queue.</p>
    case 'failed':
      return (
        <p className="rounded-lg bg-bad-soft px-3 py-2 text-sm text-bad-ink">
          {doc.errorMessage ?? 'Processing failed.'}
        </p>
      )
    case 'needs_reindex':
      return <p className="text-sm text-ink-soft">Its search index is out of date and needs rebuilding.</p>
    case 'ready':
      return null
  }
}

/** One document in the list: its name, size and status, what is happening to it, and when it was added. */
export function DocumentCard({ doc }: { doc: DocumentSummary }) {
  const details = [doc.pageCount === null ? null : formatPages(doc.pageCount), formatBytes(doc.sizeBytes)]
    .filter((part) => part !== null)
    .join(' · ')

  return (
    <article className="flex h-full flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-card">
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
          <FileText className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-medium text-ink" title={doc.displayName}>
            {doc.displayName}
          </h3>
          <p className="mt-0.5 text-sm text-ink-soft">{details}</p>
        </div>
      </div>
      <StatusDetail doc={doc} />
      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
        <StatusBadge status={doc.status} />
        <span className="text-xs text-ink-soft">Added {formatAge(doc.createdAt)}</span>
      </div>
    </article>
  )
}
