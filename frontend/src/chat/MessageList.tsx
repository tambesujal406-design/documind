import { useEffect, useRef } from 'react'
import { AnswerText } from './AnswerText.tsx'
import { CitationChip } from './CitationChip.tsx'
import type { AssistantMessage, ChatMessage, Citation } from './types.ts'

/** The citation open in the source panel, and the message it belongs to (labels such as "S1" repeat in every message). */
export type OpenCitation = { messageId: string; citation: Citation }

type Props = {
  messages: readonly ChatMessage[]
  documentName: string
  answering: boolean
  failedQuestion: string | null
  open: OpenCitation | null
  onOpenCitation: (messageId: string, citation: Citation) => void
  onRetry: () => void
}

function UserBubble({ text }: { text: string }) {
  return (
    <li className="flex justify-end">
      <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-brand-fg">
        {text}
      </p>
    </li>
  )
}

function AssistantBubble({
  message,
  open,
  onOpenCitation,
}: {
  message: AssistantMessage
  open: OpenCitation | null
  onOpenCitation: (messageId: string, citation: Citation) => void
}) {
  const openHere = open !== null && open.messageId === message.id ? open.citation : null
  const notFound = message.kind === 'not_found'

  return (
    <li className="flex">
      <div
        className={`max-w-[92%] rounded-2xl rounded-bl-md border px-4 py-3 shadow-card ${
          notFound ? 'border-dashed border-line bg-sunken' : 'border-line bg-surface'
        }`}
      >
        <p className="mb-1 text-xs font-medium text-ink-soft">
          {notFound ? 'DocuMind · not found in the document' : 'DocuMind'}
        </p>
        {notFound ? (
          <p className="whitespace-pre-wrap break-words leading-relaxed text-ink">{message.text}</p>
        ) : (
          <AnswerText
            message={message}
            selectedLabel={openHere?.label ?? null}
            onOpenCitation={(citation) => onOpenCitation(message.id, citation)}
          />
        )}
        {message.citations.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-2.5">
            <span className="text-xs font-medium text-ink-soft">Sources</span>
            {message.citations.map((citation) => (
              <CitationChip
                key={citation.label}
                citation={citation}
                selected={openHere?.label === citation.label}
                onOpen={(chosen) => onOpenCitation(message.id, chosen)}
              />
            ))}
          </div>
        )}
      </div>
    </li>
  )
}

/** Shown while the answer is on its way. */
function Thinking({ documentName }: { documentName: string }) {
  return (
    <li className="flex">
      <div className="flex max-w-[92%] items-center gap-3 rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3 shadow-card">
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-brand motion-safe:animate-pulse" />
          <span className="h-2 w-2 rounded-full bg-brand motion-safe:animate-pulse [animation-delay:150ms]" />
          <span className="h-2 w-2 rounded-full bg-brand motion-safe:animate-pulse [animation-delay:300ms]" />
        </span>
        <p role="status" className="min-w-0 break-words text-sm text-ink-soft">
          Searching “{documentName}”…
        </p>
      </div>
    </li>
  )
}

function FailedAnswer({ onRetry }: { onRetry: () => void }) {
  return (
    <li>
      <div
        role="alert"
        className="flex flex-wrap items-center gap-3 rounded-lg border border-bad/30 bg-bad-soft px-4 py-3 text-sm text-bad-ink"
      >
        <p className="min-w-0 flex-1">Couldn’t get an answer. Your question was kept, so you can try again.</p>
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-sunken"
        >
          Try again
        </button>
      </div>
    </li>
  )
}

/** The conversation so far. It scrolls on its own and stays at the newest message. */
export function MessageList({ messages, documentName, answering, failedQuestion, open, onOpenCitation, onRetry }: Props) {
  const scroller = useRef<HTMLDivElement>(null)

  // Jump to the bottom when a message, the "searching" line or the error appears.
  useEffect(() => {
    const element = scroller.current
    if (element) element.scrollTop = element.scrollHeight
  }, [messages.length, answering, failedQuestion])

  return (
    <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
      <ol
        role="log"
        aria-label="Conversation"
        className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 sm:px-6"
      >
        {messages.map((message) =>
          message.role === 'user' ? (
            <UserBubble key={message.id} text={message.text} />
          ) : (
            <AssistantBubble key={message.id} message={message} open={open} onOpenCitation={onOpenCitation} />
          ),
        )}
        {answering && <Thinking documentName={documentName} />}
        {failedQuestion !== null && !answering && <FailedAnswer onRetry={onRetry} />}
      </ol>
    </div>
  )
}
