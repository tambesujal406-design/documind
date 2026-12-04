import { FileText, MessageSquare } from 'lucide-react'
import { formatAge, formatPages } from '../documents/format.ts'
import type { DocumentsState } from '../documents/useDocuments.ts'
import { DEFAULT_VIEW, selectDocuments } from '../documents/view.ts'
import { Link } from '../router/Link.tsx'

const READY_NEWEST_FIRST = { ...DEFAULT_VIEW, status: 'ready' } as const

function Skeleton() {
  return (
    <div aria-busy="true">
      <p role="status" className="sr-only">
        Loading documents…
      </p>
      <ul className="flex flex-col gap-3" aria-hidden="true">
        {Array.from({ length: 3 }, (_, index) => (
          <li key={index} className="h-16 rounded-card border border-line bg-surface motion-safe:animate-pulse" />
        ))}
      </ul>
    </div>
  )
}

/** The page at /chat: pick which document to ask about. Only documents that are Ready can be chatted with. */
export function ChooseDocument({ state, onReload }: { state: DocumentsState; onReload: () => void }) {
  const ready = state.kind === 'ready' ? selectDocuments(state.documents, READY_NEWEST_FIRST) : []
  const waiting = state.kind === 'ready' ? state.documents.length - ready.length : 0

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Chat</h1>
          <p className="max-w-prose text-ink-soft">
            Choose a document to ask about. Answers come only from that document, and every claim points to the
            page it came from.
          </p>
        </div>

        {state.kind === 'loading' && <Skeleton />}

        {state.kind === 'error' && (
          <section role="alert" className="rounded-card border border-bad/30 bg-bad-soft p-6 text-bad-ink">
            <h2 className="font-display text-xl font-semibold">Couldn’t load your documents</h2>
            <p className="mt-1 text-sm">Something went wrong while loading the list.</p>
            <button
              type="button"
              onClick={onReload}
              className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
            >
              Try again
            </button>
          </section>
        )}

        {state.kind === 'ready' && ready.length === 0 && (
          <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
              <MessageSquare className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="font-display text-xl font-semibold text-ink">Nothing to chat with yet</h2>
            <p className="max-w-md text-ink-soft">
              {waiting > 0
                ? 'Your documents are still being prepared. A document can be chatted with once it is Ready.'
                : 'Upload a PDF first. Once it is Ready you can ask it questions here.'}
            </p>
            <Link
              to={{ name: 'documents' }}
              className="mt-2 inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
            >
              Go to Documents
            </Link>
          </section>
        )}

        {ready.length > 0 && (
          <section aria-labelledby="choose-title">
            <h2 id="choose-title" className="sr-only">
              Documents you can chat with
            </h2>
            <ul className="flex flex-col gap-3">
              {ready.map((doc) => (
                <li key={doc.id}>
                  <Link
                    to={{ name: 'chat', documentId: doc.id }}
                    className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 shadow-card transition-colors hover:border-brand"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-strong">
                      <FileText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium text-ink">{doc.displayName}</span>
                      <span className="text-sm text-ink-soft">
                        {doc.pageCount === null ? '' : `${formatPages(doc.pageCount)} · `}Added {formatAge(doc.createdAt)}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-medium text-brand-strong">Ask questions</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
