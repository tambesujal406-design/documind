import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type KeyboardEvent } from 'react'
import { Send } from 'lucide-react'
import { MAX_QUESTION_CHARS, cleanQuestion } from './questionRules.ts'

type Props = {
  /** True while the conversation cannot take questions at all (it has not loaded). */
  disabled: boolean
  /** True while an answer is on its way: the next question can be typed but not sent yet. */
  answering: boolean
  /** Sends the question. Returns false when it was not sent. */
  onSend: (text: string) => boolean
}

/** The tallest the box grows before it scrolls, in pixels. */
const MAX_HEIGHT = 168

/** The question box. Enter sends, Shift+Enter starts a new line. */
export function Composer({ disabled, answering, onSend }: Props) {
  const [text, setText] = useState('')
  const area = useRef<HTMLTextAreaElement>(null)

  // Grow with the text, up to a limit.
  useEffect(() => {
    const element = area.current
    if (!element) return
    element.style.height = 'auto'
    element.style.height = `${Math.min(element.scrollHeight, MAX_HEIGHT)}px`
  }, [text])

  const canSend = !disabled && !answering && cleanQuestion(text) !== null

  const submit = () => {
    if (canSend && onSend(text)) setText('')
  }

  return (
    <form
      onSubmit={(event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        submit()
      }}
      className="border-t border-line bg-canvas px-4 py-3 sm:px-6"
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-1.5">
        <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 shadow-card focus-within:border-brand">
          <label htmlFor="chat-question" className="sr-only">
            Your question
          </label>
          <textarea
            id="chat-question"
            ref={area}
            rows={1}
            value={text}
            maxLength={MAX_QUESTION_CHARS}
            disabled={disabled}
            placeholder="Ask a question about this document"
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setText(event.target.value)}
            onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
              // Enter sends. Not while an input method (Japanese, Chinese, ...) is still choosing characters.
              if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                event.preventDefault()
                submit()
              }
            }}
            className="min-h-10 w-full resize-none bg-transparent px-2 py-2 text-ink outline-none placeholder:text-ink-faint disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={!canSend}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover disabled:opacity-50"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Send
          </button>
        </div>
        <div className="flex items-center justify-between gap-3 px-1 text-xs text-ink-soft">
          <p className="hidden sm:block">Enter to send, Shift+Enter for a new line</p>
          {text.length >= MAX_QUESTION_CHARS * 0.9 && (
            <p aria-live="polite" className="ml-auto">
              {text.length.toLocaleString()} / {MAX_QUESTION_CHARS.toLocaleString()}
            </p>
          )}
        </div>
      </div>
    </form>
  )
}
