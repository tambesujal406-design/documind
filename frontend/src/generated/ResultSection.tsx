import { useId, type ReactNode } from 'react'

type Props = {
  title: string
  children: ReactNode
}

/** A titled card in a generated result ("Overview", "Key points"). It is a labelled region, so screen readers can jump between them. */
export function ResultSection({ title, children }: Props) {
  const headingId = useId()

  return (
    <section aria-labelledby={headingId} className="rounded-card border border-line bg-surface p-5 shadow-card">
      <h2 id={headingId} className="mb-3 font-display text-lg font-semibold text-ink">
        {title}
      </h2>
      {children}
    </section>
  )
}
