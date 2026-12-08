import { CitedParts } from '../chat/CitedParts.tsx'
import type { Cited } from './types.ts'
import type { SourceController } from './useOpenSource.ts'

type Props = {
  cited: Cited
  /** Names this piece of text on its screen, such as "point-2", so its chips can be told apart from other texts' chips. */
  itemId: string
  source: SourceController
}

/** AI-written text with clickable page chips, wired to the screen's source panel. Put it inside a `<p>`, `<li>` or `<dd>`. */
export function CitedText({ cited, itemId, source }: Props) {
  return (
    <span className="whitespace-pre-wrap break-words">
      <CitedParts
        text={cited.text}
        citations={cited.citations}
        selectedLabel={source.selectedLabel(itemId)}
        onOpen={(citation) => source.toggle(itemId, citation)}
      />
    </span>
  )
}
