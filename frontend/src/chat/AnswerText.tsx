import { CitedParts } from './CitedParts.tsx'
import type { AssistantMessage, Citation } from './types.ts'

type Props = {
  message: AssistantMessage
  /** The label (such as "S1") of this message's citation that is open in the source panel, if any. */
  selectedLabel: string | null
  onOpenCitation: (citation: Citation) => void
}

/** The text of an answer, with a source chip wherever the answer relied on a passage. */
export function AnswerText({ message, selectedLabel, onOpenCitation }: Props) {
  return (
    <p className="whitespace-pre-wrap break-words leading-relaxed text-ink">
      <CitedParts
        text={message.text}
        citations={message.citations}
        selectedLabel={selectedLabel}
        onOpen={onOpenCitation}
      />
    </p>
  )
}
