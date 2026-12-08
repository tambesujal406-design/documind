import { useCallback, useEffect, useRef, useState } from 'react'
import type { Stored } from './types.ts'

/**
 * Where a generated result is in its life (TD-025):
 * - `loading`: asking the server whether one is already stored,
 * - `none`: nothing stored yet, so the person can create it,
 * - `working`: being generated (this takes a while with a real AI),
 * - `ready`: here it is,
 * - `error`: it could not be loaded or created, and `during` says which, so Try again does the right thing.
 */
export type GeneratedState<T> =
  | { kind: 'loading' }
  | { kind: 'none' }
  | { kind: 'working' }
  | { kind: 'ready'; stored: Stored<T> }
  | { kind: 'error'; during: 'loading' | 'creating' }

/**
 * Load a stored result when the screen opens, and create one when asked.
 *
 * `load` resolves with the stored result, or null when there is none. `create` generates it. Both must
 * keep the same identity while they mean the same thing (wrap them in `useCallback`), because a change
 * of identity loads again. Leaving the screen cancels whatever is in flight.
 */
export function useGenerated<T>(
  load: (signal: AbortSignal) => Promise<Stored<T> | null>,
  create: (signal: AbortSignal) => Promise<Stored<T>>,
) {
  const [state, setState] = useState<GeneratedState<T>>({ kind: 'loading' })
  // Changing this number runs the loading effect again, which is how "Try again" after a loading error works.
  const [attempt, setAttempt] = useState(0)
  const creating = useRef<AbortController | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal)
      .then((stored) => {
        if (controller.signal.aborted) return
        setState(stored ? { kind: 'ready', stored } : { kind: 'none' })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setState({ kind: 'error', during: 'loading' })
      })

    return () => controller.abort()
  }, [load, attempt])

  const reload = useCallback(() => {
    setState({ kind: 'loading' })
    setAttempt((count) => count + 1)
  }, [])

  const start = useCallback(() => {
    creating.current?.abort()
    const controller = new AbortController()
    creating.current = controller
    setState({ kind: 'working' })

    create(controller.signal)
      .then((stored) => {
        if (controller.signal.aborted) return
        setState({ kind: 'ready', stored })
      })
      .catch(() => {
        if (controller.signal.aborted) return
        setState({ kind: 'error', during: 'creating' })
      })
  }, [create])

  useEffect(() => {
    // `creating` is a plain holder, not a page element, so reading it when the screen closes is intended.
    const holder = creating
    return () => holder.current?.abort()
  }, [])

  return { state, start, reload } as const
}
