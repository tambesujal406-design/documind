import { splitAnswer } from './answerParts.ts'
import { CitationChip } from './CitationChip.tsx'
import type { Citation } from './types.ts'

type Props = {
  /** AI-written text with `[S1]`-style markers. */
  text: string
  citations: readonly Citation[]
  /** The label (such as "S1") of this text's citation that is open in the source panel, if any. */
  selectedLabel: string | null
  onOpen: (citation: Citation) => void
}

/**
 * The words of an AI-written text, with a source chip wherever it relied on a passage. It renders only
 * the pieces (no wrapper), so it can sit inside a paragraph, a list item or a table cell. A marker with
 * no matching citation is dropped (TD-005), see `splitAnswer`.
 */
export function CitedParts({ text, citations, selectedLabel, onOpen }: Props) {
  const parts = splitAnswer(text, citations)

  return (
    <>
      {parts.map((part, index) =>
        part.kind === 'text' ? (
          <span key={index}>{part.text}</span>
        ) : (
          <CitationChip
            key={index}
            citation={part.citation}
            selected={selectedLabel === part.citation.label}
            onOpen={onOpen}
          />
        ),
      )}
    </>
  )
}
