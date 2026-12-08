import type { ChangeEvent } from 'react'
import type { DocumentSummary } from '../documents/types.ts'

type Props = {
  /** Unique on the page, for the label. */
  id: string
  /** What the choice is for. It is read by screen readers and shown only when `visibleLabel` is set. */
  label: string
  /** The chosen document's id, or '' when nothing is chosen yet. */
  value: string
  choices: readonly DocumentSummary[]
  onChange: (documentId: string) => void
  visibleLabel?: boolean
}

/** A labelled drop-down of documents. With nothing chosen it shows "Choose a document" first. */
export function DocumentSelect({ id, label, value, choices, onChange, visibleLabel = false }: Props) {
  return (
    <div className="flex min-w-0 max-w-full flex-col gap-1">
      <label htmlFor={id} className={visibleLabel ? 'text-xs font-medium text-ink-soft' : 'sr-only'}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.target.value)}
        className="w-full min-w-0 max-w-72 truncate rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:bg-sunken"
      >
        {value === '' && (
          <option value="" disabled>
            Choose a document
          </option>
        )}
        {choices.map((choice) => (
          <option key={choice.id} value={choice.id}>
            {choice.displayName}
          </option>
        ))}
      </select>
    </div>
  )
}
