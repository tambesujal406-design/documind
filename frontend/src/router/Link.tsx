import type { MouseEvent, ReactNode } from 'react'
import { hrefFor, navigate } from './navigate.ts'
import type { Route } from './route.ts'

type Props = {
  to: Route
  children: ReactNode
  className?: string
  'aria-current'?: 'page'
  'aria-label'?: string
  /** Called after a plain click has moved to the screen. The menu drawer uses it to close itself. */
  onNavigate?: () => void
}

/**
 * A normal link that moves between screens without reloading the page. It still has a real address,
 * so "open in new tab", copy link and middle click work. Only a plain left click is taken over.
 */
export function Link({ to, children, className, 'aria-current': ariaCurrent, 'aria-label': ariaLabel, onNavigate }: Props) {
  return (
    <a
      href={hrefFor(to)}
      className={className}
      aria-current={ariaCurrent}
      aria-label={ariaLabel}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        const plainLeftClick =
          event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
        if (event.defaultPrevented || !plainLeftClick) return
        event.preventDefault()
        navigate(to)
        onNavigate?.()
      }}
    >
      {children}
    </a>
  )
}
