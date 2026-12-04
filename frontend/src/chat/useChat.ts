import { useCallback, useEffect, useRef, useState } from 'react'
import { askQuestion, fetchConversation } from './chatApi.ts'
import { cleanQuestion } from './questionRules.ts'
import type { ChatMessage } from './types.ts'

/** Whether the earlier messages of the conversation have arrived. */
export type HistoryState = 'loading' | 'error' | 'ready'

/**
 * One conversation about one document: its earlier messages, asking a new question, and what to do when
 * an answer fails. The screen gives it a `key`, so moving to another document starts a fresh instance.
 *
 * - While an answer is on its way the question is already on screen, and `answering` is true.
 * - If the answer fails, the question stays and `failedQuestion` holds it, so "Try again" can ask it once more.
 * - Leaving the screen cancels the question in flight, so a late answer cannot land in the wrong place.
 */
export function useChat(documentId: string) {
  const [history, setHistory] = useState<HistoryState>('loading')
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [answering, setAnswering] = useState(false)
  const [failedQuestion, setFailedQuestion] = useState<string | null>(null)
  // Changing this number runs the loading effect again ("Try again" on the history).
  const [attempt, setAttempt] = useState(0)

  const inFlight = useRef<AbortController | null>(null)
  const busy = useRef(false)
  const localCount = useRef(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchConversation(documentId, controller.signal)
      .then((earlier) => {
        if (controller.signal.aborted) return
        setMessages(earlier)
        setHistory('ready')
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setHistory('error')
      })
    return () => controller.abort()
  }, [documentId, attempt])

  useEffect(() => () => inFlight.current?.abort(), [])

  const reloadHistory = useCallback(() => {
    setHistory('loading')
    setAttempt((count) => count + 1)
  }, [])

  /** Ask the server and add its reply. The question itself is already on screen. */
  const ask = useCallback(
    async (question: string) => {
      busy.current = true
      setAnswering(true)
      setFailedQuestion(null)

      const controller = new AbortController()
      inFlight.current = controller
      try {
        const reply = await askQuestion(documentId, question, controller.signal)
        if (controller.signal.aborted) return
        setMessages((current) => [...current, reply])
      } catch {
        if (controller.signal.aborted) return
        setFailedQuestion(question)
      } finally {
        if (!controller.signal.aborted) {
          busy.current = false
          setAnswering(false)
        }
      }
    },
    [documentId],
  )

  /** Put a new question on screen and ask it. Returns false when there was nothing to send. */
  const send = useCallback(
    (text: string): boolean => {
      const question = cleanQuestion(text)
      if (question === null || busy.current) return false

      localCount.current += 1
      const asked: ChatMessage = {
        id: `local-${localCount.current}`,
        role: 'user',
        text: question,
        createdAt: new Date().toISOString(),
      }
      setMessages((current) => [...current, asked])
      void ask(question)
      return true
    },
    [ask],
  )

  /** Ask the failed question again. It is already on screen, so nothing is added. */
  const retry = useCallback(() => {
    if (failedQuestion === null || busy.current) return
    void ask(failedQuestion)
  }, [ask, failedQuestion])

  return { history, messages, answering, failedQuestion, send, retry, reloadHistory } as const
}
