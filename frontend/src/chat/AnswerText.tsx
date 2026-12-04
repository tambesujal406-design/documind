import { splitAnswer } from './answerParts.ts'
import { CitationChip } from './CitationChip.tsx'
import type { AssistantMessage, Citation } from './types.ts'

type Props = {
  message: AssistantMessage
  /** The label (such as "S1") of this message's citation that is open in the source panel, if any. */
  selectedLabel: string | null
  onOpenCitation: (citation: Citation) => void
}

/** The text of an answer, with a source chip wherever the answer relied on a passage. */
export function AnswerText({ message, selectedLabel, onOpenCitation }: Props) {
  const parts = splitAnswer(message.text, message.citations)

  return (
    <p className="whitespace-pre-wrap break-words leading-relaxed text-ink">
      {parts.map((part, index) =>
        part.kind === 'text' ? (
          <span key={index}>{part.text}</span>
        ) : (
          <CitationChip
            key={index}
            citation={part.citation}
            selected={selectedLabel === part.citation.label}
            onOpen={onOpenCitation}
          />
        ),
      )}
    </p>
  )
}
