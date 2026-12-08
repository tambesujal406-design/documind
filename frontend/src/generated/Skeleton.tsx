// Grey placeholder shapes shown while something loads or is being generated. They are hidden from
// screen readers; the view around them carries the status text (see GenerationView).

const LINE_WIDTHS = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3'] as const

/** A few lines of text, the last one shorter. */
export function SkeletonLines({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <div
          key={index}
          className={`h-3 rounded bg-sunken motion-safe:animate-pulse ${index === lines - 1 ? 'w-2/3' : LINE_WIDTHS[index % LINE_WIDTHS.length]}`}
        />
      ))}
    </div>
  )
}

/** A card with a heading bar and a few lines of text. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="flex flex-col gap-4 rounded-card border border-line bg-surface p-5 shadow-card" aria-hidden="true">
      <div className="h-5 w-1/3 rounded bg-sunken motion-safe:animate-pulse" />
      <SkeletonLines lines={lines} />
    </div>
  )
}

/** The stand-in for a whole generated result: an overview card and two more below it. */
export function SkeletonResult() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <SkeletonCard lines={4} />
      <SkeletonCard lines={3} />
      <SkeletonCard lines={3} />
    </div>
  )
}
