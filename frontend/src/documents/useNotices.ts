import { useCallback, useRef, useState } from 'react'

export type NoticeTone = 'error' | 'info'

export type Notice = { id: number; tone: NoticeTone; text: string }

/** Add a message to the notices shown above the list. */
export type Notify = (tone: NoticeTone, text: string) => void

/** How many messages stay on screen at once. Older ones are dropped first. */
const MAX_NOTICES = 5

/** A short list of messages (a rejected file, a failed retry, a deleted document) with a way to dismiss each. */
export function useNotices() {
  const [notices, setNotices] = useState<Notice[]>([])
  const lastId = useRef(0)

  const notify = useCallback<Notify>((tone, text) => {
    lastId.current += 1
    const notice: Notice = { id: lastId.current, tone, text }
    setNotices((current) => [...current, notice].slice(-MAX_NOTICES))
  }, [])

  const dismiss = useCallback((id: number) => {
    setNotices((current) => current.filter((notice) => notice.id !== id))
  }, [])

  return { notices, notify, dismiss } as const
}
