import { MessageSquare } from 'lucide-react'

/** Questions that make sense for almost any document. Pressing one asks it. */
const SUGGESTIONS = [
  'What is this document about?',
  'What are the key points?',
  'Explain the main terms in simple words',
] as const

type Props = {
  documentName: string
  onAsk: (question: string) => void
  /** True while an answer is on its way, so a second question cannot be started. */
  disabled: boolean
}

/** What a conversation with no messages shows: a short explanation and a few questions to start with. */
export function EmptyConversation({ documentName, onAsk, disabled }: Props) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-4 px-4 py-12 text-center sm:px-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
          <MessageSquare className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 className="max-w-full break-words font-display text-2xl font-semibold text-ink">
          Ask “{documentName}” anything
        </h2>
        <p className="max-w-md text-ink-soft">
          Answers come only from this document, and every claim points to the page it came from. If the document
          does not say, DocuMind will tell you so.
        </p>
        <ul className="mt-2 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((question) => (
            <li key={question}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onAsk(question)}
                className="rounded-full border border-line bg-surface px-4 py-2 text-sm text-ink transition-colors hover:border-brand hover:bg-brand-soft disabled:opacity-50"
              >
                {question}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
