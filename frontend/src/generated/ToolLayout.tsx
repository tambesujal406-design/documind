import type { ReactNode } from 'react'
import { SourcePanel } from '../chat/SourcePanel.tsx'
import type { SourceController } from './useOpenSource.ts'

type Props = {
  /** The screen's name, shown as the page heading. */
  title: string
  /** What sits at the right of the heading: the document choosers. */
  controls?: ReactNode
  /** The screen's source panel controller. Leave it out for a screen that has no citations yet (while loading). */
  source?: SourceController
  children: ReactNode
}

/**
 * The frame of the Summaries, Compare and Study screens: a heading bar that stays in place, the content
 * scrolling underneath it, and, when a citation is open, the source panel (beside the content on wide
 * screens, a sheet from the bottom on narrow ones). Chat uses the same arrangement.
 */
export function ToolLayout({ title, controls, source, children }: Props) {
  return (
    <div className="flex min-h-0 flex-1">
      <section aria-label={title} className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-3 sm:px-6">
          <h1 className="font-display text-xl font-semibold text-ink">{title}</h1>
          {controls && <div className="ml-auto flex min-w-0 max-w-full flex-wrap items-end gap-2">{controls}</div>}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">{children}</div>
        </div>
      </section>

      {source && <SourcePanel citation={source.open?.citation ?? null} onClose={source.close} />}
    </div>
  )
}
