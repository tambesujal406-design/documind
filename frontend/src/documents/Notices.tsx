import { useEffect } from 'react'
import { X } from 'lucide-react'
import type { Notice } from './useNotices.ts'

/** Information fades away by itself after this long. Errors stay until they are dismissed. */
const INFO_MILLISECONDS = 8000

function NoticeItem({ notice, onDismiss }: { notice: Notice; onDismiss: (id: number) => void }) {
  const { id, tone, text } = notice

  useEffect(() => {
    if (tone !== 'info') return
    const timer = window.setTimeout(() => onDismiss(id), INFO_MILLISECONDS)
    return () => window.clearTimeout(timer)
  }, [id, tone, onDismiss])

  // Full class names are written out so Tailwind can find them.
  const look =
    tone === 'error'
      ? 'border-bad/30 bg-bad-soft text-bad-ink'
      : 'border-brand/30 bg-brand-soft text-brand-strong'

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-3 rounded-lg border px-3 py-2 text-sm ${look}`}
    >
      <p className="min-w-0 flex-1 break-words">{text}</p>
      <button
        type="button"
        onClick={() => onDismiss(id)}
        aria-label="Dismiss message"
        className="-mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-black/10 dark:hover:bg-white/10"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

/** The messages above the list: rejected files, failed actions, "deleted", "already in your library". */
export function Notices({
  notices,
  onDismiss,
}: {
  notices: readonly Notice[]
  onDismiss: (id: number) => void
}) {
  if (notices.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      {notices.map((notice) => (
        <NoticeItem key={notice.id} notice={notice} onDismiss={onDismiss} />
      ))}
    </div>
  )
}
