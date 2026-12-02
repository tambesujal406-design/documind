import { useEffect, useRef, type MouseEvent } from 'react'
import type { DocumentSummary } from './types.ts'

type Props = {
  /** The document to delete, or null when the dialog is closed. */
  doc: DocumentSummary | null
  busy: boolean
  onCancel: () => void
  onConfirm: (doc: DocumentSummary) => void
}

/**
 * Asks before deleting. It is a native <dialog>, like the phone menu: the browser dims the page,
 * keeps keyboard focus inside and closes it on Escape. Focus starts on "Cancel", the safe choice.
 */
export function DeleteDialog({ doc, busy, onCancel, onConfirm }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (doc && !dialog.open) dialog.showModal()
    if (!doc && dialog.open) dialog.close()
  }, [doc])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="delete-title"
      onClose={onCancel}
      onClick={(event: MouseEvent<HTMLDialogElement>) => {
        // A click on the dimmed area outside the box lands on the dialog itself.
        if (event.target === event.currentTarget) onCancel()
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-card border border-line bg-surface p-0 text-ink shadow-card backdrop:bg-black/50"
    >
      {doc && (
        <div className="flex flex-col gap-3 p-6">
          <h2 id="delete-title" className="font-display text-xl font-semibold">
            Delete this document?
          </h2>
          <p className="break-words font-medium">{doc.displayName}</p>
          <p className="text-sm text-ink-soft">
            This removes the PDF and everything built from it: its summaries, study material and chats
            about only this document. It cannot be undone.
          </p>
          <div className="mt-2 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={onCancel}
              className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => onConfirm(doc)}
              className="rounded-lg border border-bad/40 bg-bad-soft px-4 py-2 text-sm font-medium text-bad-ink transition-colors hover:border-bad disabled:opacity-60"
            >
              {busy ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
