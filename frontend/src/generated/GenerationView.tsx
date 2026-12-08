import type { ComponentType, ReactNode } from 'react'
import { formatAge } from '../documents/format.ts'
import { SkeletonResult } from './Skeleton.tsx'
import type { Stored } from './types.ts'
import type { GeneratedState } from './useGenerated.ts'

type IconType = ComponentType<{ className?: string; 'aria-hidden'?: 'true' }>

type Props<T> = {
  state: GeneratedState<T>
  /** What is being made, in lower case, for messages: "summary", "comparison", "quiz". */
  noun: string
  icon: IconType
  /** The heading shown when nothing has been made yet ("No summary yet"). */
  idleTitle: string
  idleText: string
  /** The button that makes it ("Create summary"). */
  createLabel: string
  /** The status line while it is being made. */
  workingText: string
  onCreate: () => void
  onReload: () => void
  /** The grey placeholder shown while loading and while working. */
  skeleton?: ReactNode
  /** The finished result. */
  children: (stored: Stored<T>) => ReactNode
}

const secondaryButton =
  'rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken'

/**
 * Every stage of a generated result on one screen, so Summaries, Compare and Study mode look and behave
 * alike: loading (a skeleton), nothing yet (an explanation and a create button), working (status text
 * and a skeleton), failed (what went wrong and Try again), and the result itself.
 */
export function GenerationView<T>({
  state,
  noun,
  icon: Icon,
  idleTitle,
  idleText,
  createLabel,
  workingText,
  onCreate,
  onReload,
  skeleton = <SkeletonResult />,
  children,
}: Props<T>) {
  switch (state.kind) {
    case 'loading':
      return (
        <div aria-busy="true">
          <p role="status" className="sr-only">
            Loading the {noun}…
          </p>
          {skeleton}
        </div>
      )

    case 'none':
      return (
        <section className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-surface px-6 py-12 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
            <Icon className="h-7 w-7" aria-hidden="true" />
          </span>
          <h2 className="font-display text-xl font-semibold text-ink">{idleTitle}</h2>
          <p className="max-w-md text-ink-soft">{idleText}</p>
          <button
            type="button"
            onClick={onCreate}
            className="mt-2 inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
          >
            {createLabel}
          </button>
        </section>
      )

    case 'working':
      return (
        <div className="flex flex-col gap-4" aria-busy="true">
          <p role="status" className="flex items-center gap-2 text-sm font-medium text-ink-soft">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-brand motion-safe:animate-pulse" />
            {workingText}
          </p>
          {skeleton}
        </div>
      )

    case 'error':
      return (
        <section role="alert" className="rounded-card border border-bad/30 bg-bad-soft p-6 text-bad-ink">
          <h2 className="font-display text-xl font-semibold">
            {state.during === 'creating' ? `Couldn’t create the ${noun}` : `Couldn’t load the ${noun}`}
          </h2>
          <p className="mt-1 text-sm">
            {state.during === 'creating'
              ? 'Something went wrong while it was being made. Your document itself is not affected, and you can try again.'
              : 'Something went wrong while loading it. Your document itself is not affected.'}
          </p>
          <button type="button" onClick={state.during === 'creating' ? onCreate : onReload} className={`mt-4 ${secondaryButton}`}>
            Try again
          </button>
        </section>
      )

    case 'ready':
      return (
        <div className="flex flex-col gap-6">
          <p className="text-sm text-ink-soft">Created {formatAge(state.stored.createdAt)}</p>
          {children(state.stored)}
        </div>
      )
  }
}
