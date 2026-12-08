import { Link } from '../router/Link.tsx'
import type { Route } from '../router/route.ts'

type Props = {
  /** Why the document cannot be used. */
  reason: 'missing' | 'not-ready'
  /** What the screen does with a document, to finish "You can ... a document once it is Ready" ("chat with", "summarise"). */
  doing: string
  /** The screen's own "choose a document" page. */
  chooserRoute: Route
  /** Which document is meant, when a screen uses more than one ("The first document"). */
  subject?: string
}

/** Shown when the address names a document that does not exist (or was deleted), or is not Ready yet. */
export function NotAvailable({ reason, doing, chooserRoute, subject = 'This document' }: Props) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-start gap-3 px-4 py-12 sm:px-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink">
          {reason === 'missing' ? `${subject} is not here` : `${subject} is not ready yet`}
        </h1>
        <p className="max-w-prose text-ink-soft">
          {reason === 'missing'
            ? 'It may have been deleted, or the address may be wrong.'
            : `You can ${doing} a document once it is Ready. Check its status on the Documents screen.`}
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Link
            to={chooserRoute}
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
