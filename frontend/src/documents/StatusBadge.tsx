import { STATUS_LABEL } from './status.ts'
import type { DocumentStatus } from './types.ts'

type Look = {
  /** Pill colours. Full class names are written out so Tailwind can find them. */
  pill: string
  dot: string
}

const LOOKS: Record<DocumentStatus, Look> = {
  ready: { pill: 'bg-ok-soft text-ok-ink ring-ok/30', dot: 'bg-ok' },
  processing: {
    pill: 'bg-brand-soft text-brand-strong ring-brand/30',
    dot: 'bg-brand motion-safe:animate-pulse',
  },
  pending: { pill: 'bg-sunken text-ink-soft ring-line', dot: 'bg-ink-faint' },
  failed: { pill: 'bg-bad-soft text-bad-ink ring-bad/30', dot: 'bg-bad' },
  needs_reindex: { pill: 'bg-warn-soft text-warn-ink ring-warn/30', dot: 'bg-warn' },
}

/** A small coloured pill with a dot and a word. The word carries the meaning, so colour is never the only signal. */
export function StatusBadge({ status }: { status: DocumentStatus }) {
  const look = LOOKS[status]

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${look.pill}`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 shrink-0 rounded-full ${look.dot}`} />
      {STATUS_LABEL[status]}
    </span>
  )
}
