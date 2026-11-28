import { useEffect, useState } from 'react'
import { ApiNotConfiguredError, getHealth } from '../api.ts'

/** What the page knows about the backend right now. */
type Status =
  | { kind: 'checking' }
  | { kind: 'connected'; service: string }
  | { kind: 'not-configured' }
  | { kind: 'unreachable' }

/** Ask the backend once, when this component appears, and report what happened. */
function useBackendStatus(): Status {
  const [status, setStatus] = useState<Status>({ kind: 'checking' })

  useEffect(() => {
    const controller = new AbortController()

    getHealth(controller.signal)
      .then((health) => {
        if (controller.signal.aborted) return
        setStatus({ kind: 'connected', service: health.service })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return
        setStatus(
          error instanceof ApiNotConfiguredError
            ? { kind: 'not-configured' }
            : { kind: 'unreachable' },
        )
      })

    // If the page closes (or React re-runs this effect), drop the request and
    // ignore its result so an old answer can never overwrite a newer one.
    return () => controller.abort()
  }, [])

  return status
}

type Badge = {
  label: string
  hint?: string
  pill: string
  dot: string
}

/** How each status looks. Full class names are written out so Tailwind can find them. */
function describe(status: Status): Badge {
  switch (status.kind) {
    case 'checking':
      return {
        label: 'Checking the backend…',
        pill: 'bg-warn-soft text-warn-ink ring-warn/30',
        dot: 'bg-warn motion-safe:animate-pulse',
      }
    case 'connected':
      return {
        label: `Backend connected (${status.service})`,
        pill: 'bg-ok-soft text-ok-ink ring-ok/30',
        dot: 'bg-ok',
      }
    case 'not-configured':
      return {
        label: 'Backend address not set',
        hint: 'Copy .env.example to .env.local, then restart npm run dev.',
        pill: 'bg-bad-soft text-bad-ink ring-bad/30',
        dot: 'bg-bad',
      }
    case 'unreachable':
      return {
        label: 'Backend not reachable',
        hint: 'Start it with: python -m uvicorn app.main:app --reload',
        pill: 'bg-bad-soft text-bad-ink ring-bad/30',
        dot: 'bg-bad',
      }
  }
}

/** A small badge that says whether the frontend can reach the backend (with a hint when it cannot). */
export function BackendStatus() {
  const badge = describe(useBackendStatus())

  return (
    <div className="flex flex-col gap-2">
      <div
        role="status"
        className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${badge.pill}`}
      >
        <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${badge.dot}`} />
        {badge.label}
      </div>
      {badge.hint && <p className="text-xs text-ink-soft">{badge.hint}</p>}
    </div>
  )
}
