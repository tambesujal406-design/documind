const KB = 1024
const MB = KB * 1024
const GB = MB * 1024

/** 1536 becomes "1.5 KB". Uses 1024 per step, the way file managers show sizes. */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < KB) return `${Math.round(bytes)} B`
  if (bytes < MB) return `${trim(bytes / KB)} KB`
  if (bytes < GB) return `${trim(bytes / MB)} MB`
  return `${trim(bytes / GB)} GB`
}

/** One decimal place, with a trailing ".0" removed ("2.0" becomes "2"). */
function trim(value: number): string {
  return value.toFixed(1).replace(/\.0$/, '')
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * A short, friendly age: "just now", "5 min ago", "3 h ago", "Yesterday", "6 days ago",
 * and a plain date once it is more than a month old. `now` is a parameter so tests can fix it.
 */
export function formatAge(iso: string, now: number = Date.now()): string {
  const then = Date.parse(iso)
  if (Number.isNaN(then)) return 'Unknown date'

  const elapsed = now - then
  if (elapsed < MINUTE) return 'just now'
  if (elapsed < HOUR) return `${Math.floor(elapsed / MINUTE)} min ago`
  if (elapsed < DAY) return `${Math.floor(elapsed / HOUR)} h ago`
  if (elapsed < 2 * DAY) return 'Yesterday'
  if (elapsed < 30 * DAY) return `${Math.floor(elapsed / DAY)} days ago`
  return new Date(then).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "1 page", "12 pages". */
export function formatPages(count: number): string {
  return count === 1 ? '1 page' : `${count} pages`
}
