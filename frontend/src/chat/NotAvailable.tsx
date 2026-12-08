import { Link } from '../router/Link.tsx'

type Props = {
  /** Why the document cannot be chatted with. */
  reason: 'missing' | 'not-ready'
}

/** Shown at /chat/<id> when the document does not exist (or was deleted), or is not Ready yet. */
export function NotAvailable({ reason }: Props) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          {reason === 'missing' ? 'This document is not here' : 'This document is not ready yet'}
        </h1>
        <p className="max-w-prose text-ink-soft">
          {reason === 'missing'
            ? 'It may have been deleted, or the address may be wrong.'
            : 'You can chat with a document once it is Ready. Check its status on the Documents screen.'}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            to={{ name: 'chat', documentId: null }}
            className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
          >
            Choose another document
          </Link>
          <Link
            to={{ name: 'documents' }}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
          >
            Go to Documents
          </Link>
        </div>
      </div>
    </div>
  )
}
