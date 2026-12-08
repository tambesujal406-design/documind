import { useCallback, useState } from 'react'
import type { Citation } from '../chat/types.ts'

/** The citation open in the source panel, and which piece of text it belongs to (`S1` of two texts are different sources). */
export type OpenSource = { itemId: string; citation: Citation }

type Remembered = OpenSource & { scope: string }

/**
 * Which source passage is open in the panel next to a screen's content. Pressing the open chip again
 * closes it. `itemId` names the piece of text the chip sits in, so the same label in two places
 * (every text has its own S1) is never mixed up.
 *
 * `scope` names what the screen is showing right now (a document, a pair of documents, a kind of study
 * material). Once the screen shows something else, an open passage from the old content is treated as
 * closed, so a passage never stays open beside content it does not belong to.
 */
export function useOpenSource(scope: string) {
  const [remembered, setRemembered] = useState<Remembered | null>(null)
  const open: OpenSource | null = remembered && remembered.scope === scope ? remembered : null

  const toggle = useCallback(
    (itemId: string, citation: Citation) => {
      setRemembered((current) =>
        current && current.scope === scope && current.itemId === itemId && current.citation.label === citation.label
          ? null
          : { scope, itemId, citation },
      )
    },
    [scope],
  )

  const close = useCallback(() => setRemembered(null), [])

  /** The label of the open citation if it belongs to this piece of text, else null. */
  const selectedLabel = (itemId: string): string | null => (open && open.itemId === itemId ? open.citation.label : null)

  return { open, toggle, close, selectedLabel }
}

export type SourceController = ReturnType<typeof useOpenSource>
