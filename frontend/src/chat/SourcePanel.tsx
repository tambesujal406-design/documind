import { useEffect, useRef, type MouseEvent } from 'react'
import { X } from 'lucide-react'
import { useMediaQuery } from '../useMediaQuery.ts'
import type { Citation } from './types.ts'

type Props = {
  /** The citation to show, or null when the panel is closed. */
  citation: Citation | null
  onClose: () => void
}

/** What a citation points at: the page, the document, and the passage quoted from it. */
function SourceDetails({ citation, onClose }: { citation: Citation; onClose: () => void }) {
  return (
    <div className="flex flex-col gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">Source</p>
          <h2 id="source-title" className="font-display text-xl font-semibold text-ink">
            Page {citation.page}
          </h2>
          <p className="break-words text-sm text-ink-soft">{citation.documentName}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close source"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-sunken hover:text-ink"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <figure>
        <figcaption className="mb-2 text-xs font-medium text-ink-soft">From the document</figcaption>
        <blockquote className="rounded-lg border-l-4 border-mark bg-sunken px-4 py-3 font-display text-base leading-relaxed text-ink">
          <mark className="rounded bg-mark/40 px-0.5 text-inherit dark:bg-mark/25">{citation.snippet}</mark>
        </blockquote>
      </figure>

      <p className="text-xs text-ink-soft">
        This is the passage the answer relied on, quoted from the PDF. It was not written by the AI.
      </p>

      <button
        type="button"
        disabled
        className="inline-flex items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink-soft opacity-70"
      >
        Open page {citation.page} in the document
        <span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] font-medium text-ink-soft">Soon</span>
      </button>
    </div>
  )
}

/** On a phone or narrow window the source slides up as a sheet. It is a native <dialog>, like the menu and the delete question. */
function SourceSheet({ citation, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (citation && !dialog.open) dialog.showModal()
    if (!citation && dialog.open) dialog.close()
  }, [citation])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="source-title"
      onClose={onClose}
      onClick={(event: MouseEvent<HTMLDialogElement>) => {
        // A click on the dimmed area outside the sheet lands on the dialog itself.
        if (event.target === event.currentTarget) onClose()
      }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-card border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-black/50"
    >
      {citation && <SourceDetails citation={citation} onClose={onClose} />}
    </dialog>
  )
}

/** Beside the conversation, on wide screens. Escape closes it, wherever keyboard focus is. */
function SourceSidebar({ citation, onClose }: { citation: Citation; onClose: () => void }) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <aside
      aria-labelledby="source-title"
      className="hidden w-96 shrink-0 overflow-y-auto border-l border-line bg-surface xl:block"
    >
      <SourceDetails citation={citation} onClose={onClose} />
    </aside>
  )
}

/**
 * Where a clicked citation shows its passage. Beside the conversation on wide screens, as a sheet
 * from the bottom on narrow ones. TD-005: the passage is quoted from the document, never written by the AI.
 */
export function SourcePanel({ citation, onClose }: Props) {
  const wide = useMediaQuery('(min-width: 1280px)')

  if (!wide) return <SourceSheet citation={citation} onClose={onClose} />
  if (!citation) return null

  return <SourceSidebar citation={citation} onClose={onClose} />
}
