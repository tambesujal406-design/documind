import type { Citation } from './types.ts'

/** A piece of an answer: plain words, or a source chip. */
export type AnswerPart = { kind: 'text'; text: string } | { kind: 'cite'; citation: Citation }

const MARKER = /\[(S\d+)\]/g

/**
 * Cut an answer such as `Deadlock needs four conditions [S1].` into words and source chips.
 *
 * A label is turned into a chip only if the server sent a citation for it. A label with no matching
 * citation is removed, and never shown, so the screen cannot display a source that was not found
 * (TD-005: no fabricated citations).
 */
export function splitAnswer(text: string, citations: readonly Citation[]): AnswerPart[] {
  const byLabel = new Map(citations.map((citation) => [citation.label, citation]))
  const parts: AnswerPart[] = []

  const addText = (value: string) => {
    if (value === '') return
    const last = parts[parts.length - 1]
    if (last?.kind === 'text') last.text += value
    else parts.push({ kind: 'text', text: value })
  }

  let position = 0
  for (const match of text.matchAll(MARKER)) {
    const start = match.index
    addText(text.slice(position, start))
    position = start + match[0].length

    const citation = byLabel.get(match[1])
    if (citation) {
      parts.push({ kind: 'cite', citation })
    } else {
      // Drop the unknown label and the space in front of it, so no gap is left ("wait [S9]." becomes "wait.").
      const last = parts[parts.length - 1]
      if (last?.kind === 'text') last.text = last.text.replace(/ $/, '')
    }
  }
  addText(text.slice(position))

  return parts.filter((part) => part.kind === 'cite' || part.text !== '')
}
