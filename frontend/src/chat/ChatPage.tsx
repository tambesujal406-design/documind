import { useCallback, useState, type ChangeEvent } from 'react'
import { useDocuments } from '../documents/useDocuments.ts'
import { DEFAULT_VIEW, selectDocuments } from '../documents/view.ts'
import { navigate } from '../router/navigate.ts'
import { usePageTitle } from '../usePageTitle.ts'
import { ChooseDocument } from './ChooseDocument.tsx'
import { Composer } from './Composer.tsx'
import { EmptyConversation } from './EmptyConversation.tsx'
import { MessageList, type OpenCitation } from './MessageList.tsx'
import { NotAvailable } from './NotAvailable.tsx'
import { SourcePanel } from './SourcePanel.tsx'
import type { DocumentSummary } from '../documents/types.ts'
import { useChat } from './useChat.ts'

const READY_NEWEST_FIRST = { ...DEFAULT_VIEW, status: 'ready' } as const

function ConversationSkeleton() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto" aria-busy="true">
      <p role="status" className="sr-only">
        Loading the conversation…
      </p>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6" aria-hidden="true">
        <div className="ml-auto h-10 w-2/3 rounded-2xl bg-sunken motion-safe:animate-pulse" />
        <div className="h-24 w-5/6 rounded-2xl bg-sunken motion-safe:animate-pulse" />
        <div className="ml-auto h-10 w-1/2 rounded-2xl bg-sunken motion-safe:animate-pulse" />
      </div>
    </div>
  )
}

function HistoryError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-4 py-8 sm:px-6">
      <section role="alert" className="mx-auto max-w-xl rounded-card border border-bad/30 bg-bad-soft p-6 text-bad-ink">
        <h2 className="font-display text-xl font-semibold">Couldn’t load this conversation</h2>
        <p className="mt-1 text-sm">Something went wrong while loading it. Your document itself is not affected.</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
        >
          Try again
        </button>
      </section>
    </div>
  )
}

type ConversationProps = {
  doc: DocumentSummary
  /** Every Ready document, for the switcher at the top. */
  choices: readonly DocumentSummary[]
}

/** One conversation about one Ready document. The page gives it a `key`, so a different document starts it afresh. */
function Conversation({ doc, choices }: ConversationProps) {
  const { history, messages, answering, failedQuestion, send, retry, reloadHistory } = useChat(doc.id)
  const [open, setOpen] = useState<OpenCitation | null>(null)
  const closeSource = useCallback(() => setOpen(null), [])

  // Choosing the open citation again closes it.
  const openCitation = (messageId: string, citation: OpenCitation['citation']) =>
    setOpen((current) =>
      current && current.messageId === messageId && current.citation.label === citation.label
        ? null
        : { messageId, citation },
    )

  return (
    <div className="flex min-h-0 flex-1">
      <section aria-label="Chat" className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:px-6">
          <h1 className="font-display text-xl font-semibold text-ink">Chat</h1>
          <div className="ml-auto flex min-w-0 max-w-full items-center">
            <label htmlFor="chat-document" className="sr-only">
              Document to ask about
            </label>
            <select
              id="chat-document"
              value={doc.id}
              onChange={(event: ChangeEvent<HTMLSelectElement>) =>
                navigate({ name: 'chat', documentId: event.target.value })
              }
              className="w-full min-w-0 max-w-72 truncate rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink transition-colors hover:bg-sunken"
            >
              {choices.map((choice) => (
                <option key={choice.id} value={choice.id}>
                  {choice.displayName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {history === 'loading' && <ConversationSkeleton />}
        {history === 'error' && <HistoryError onRetry={reloadHistory} />}
        {history === 'ready' &&
          (messages.length === 0 && !answering ? (
            <EmptyConversation documentName={doc.displayName} onAsk={send} disabled={answering} />
          ) : (
            <MessageList
              messages={messages}
              documentName={doc.displayName}
              answering={answering}
              failedQuestion={failedQuestion}
              open={open}
              onOpenCitation={openCitation}
              onRetry={retry}
            />
          ))}

        <Composer disabled={history !== 'ready'} answering={answering} onSend={send} />
      </section>

      <SourcePanel citation={open?.citation ?? null} onClose={closeSource} />
    </div>
  )
}

/**
 * The Chat screen. With no document in the address it asks which one to chat with. With one, it opens
 * the conversation, if that document is Ready.
 */
export function ChatPage({ documentId }: { documentId: string | null }) {
  const { state, reload } = useDocuments()

  const readyDocuments = state.kind === 'ready' ? selectDocuments(state.documents, READY_NEWEST_FIRST) : []
  const doc =
    state.kind === 'ready' && documentId !== null
      ? state.documents.find((candidate) => candidate.id === documentId)
      : undefined

  usePageTitle(doc ? `Chat about ${doc.displayName}` : 'Chat')

  if (documentId === null) return <ChooseDocument state={state} onReload={reload} />

  // A document is named in the address, but the list has not arrived (or could not load) yet.
  if (state.kind === 'loading') return <ConversationSkeleton />
  if (state.kind === 'error') return <ChooseDocument state={state} onReload={reload} />

  if (!doc) return <NotAvailable reason="missing" />
  if (doc.status !== 'ready') return <NotAvailable reason="not-ready" />

  return <Conversation key={doc.id} doc={doc} choices={readyDocuments} />
}
