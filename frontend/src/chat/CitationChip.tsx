import type { Citation } from './types.ts'

type Props = {
  citation: Citation
  /** True while this citation's passage is open in the source panel. */
  selected: boolean
  onOpen: (citation: Citation) => void
}

/** The highlighter-coloured "p. 41" that points from an answer back into the document. */
export function CitationChip({ citation, selected, onOpen }: Props) {
  // Full class names are written out so Tailwind can find them.
  const look = selected
    ? 'bg-mark/60 ring-2 ring-brand dark:bg-mark/40'
    : 'bg-mark/40 hover:bg-mark/60 dark:bg-mark/25 dark:hover:bg-mark/40'

  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={`Source: page ${citation.page}`}
      title={`${citation.documentName}, page ${citation.page}`}
      onClick={() => onOpen(citation)}
      className={`ml-0.5 inline-flex min-h-6 min-w-6 items-center justify-center rounded-md px-1.5 align-baseline text-xs font-semibold text-mark-ink transition-colors ${look}`}
    >
      p. {citation.page}
    </button>
  )
}
