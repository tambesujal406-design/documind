import { useId, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CitedText } from '../generated/CitedText.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import type { Flashcard } from './types.ts'

const stepButton =
  'inline-flex items-center gap-1 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken aria-disabled:cursor-not-allowed aria-disabled:text-ink-soft aria-disabled:hover:bg-surface'

type Props = {
  cards: readonly Flashcard[]
  source: SourceController
}

/** One card at a time: the front, then "Show answer" for the back with its page chips. */
export function FlashcardsView({ cards, source }: Props) {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const backId = useId()

  if (cards.length === 0) {
    return <p className="rounded-card border border-line bg-surface p-5 text-ink-soft">There are no flashcards.</p>
  }

  const card = cards[index]
  const atStart = index === 0
  const atEnd = index === cards.length - 1

  // The buttons stay focusable at the ends (aria-disabled, not disabled), so keyboard focus is never dropped.
  const go = (step: -1 | 1) => {
    const next = index + step
    if (next < 0 || next >= cards.length) return
    source.close()
    setIndex(next)
    setRevealed(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-medium text-ink-soft">
        Card {index + 1} of {cards.length}
      </p>

      <article aria-live="polite" className="flex min-h-56 flex-col gap-4 rounded-card border border-line bg-surface p-6 shadow-card">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Question</p>
        <p className="break-words font-display text-2xl font-semibold leading-snug text-ink">{card.front}</p>

        <div>
          <button
            type="button"
            aria-expanded={revealed}
            aria-controls={backId}
            onClick={() => setRevealed((shown) => !shown)}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
          >
            {revealed ? 'Hide answer' : 'Show answer'}
          </button>
        </div>

        <div id={backId} hidden={!revealed} className="rounded-lg bg-sunken p-4">
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-soft">Answer</p>
          <p className="leading-relaxed text-ink">
            <CitedText cited={card.back} itemId={`card-${card.id}`} source={source} />
          </p>
        </div>
      </article>

      <div className="flex items-center justify-between gap-3">
        <button type="button" aria-disabled={atStart || undefined} onClick={() => go(-1)} className={stepButton}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </button>
        <button type="button" aria-disabled={atEnd || undefined} onClick={() => go(1)} className={stepButton}>
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
