import { routePath, type Route } from './route.ts'

/** Sent on the window after the address is changed from code, because the browser sends nothing for that. */
export const NAVIGATE_EVENT = 'documind:navigate'

/** The address for a screen. The `?mock=...` part is kept, so the sample-data switches survive moving around. */
export function hrefFor(route: Route): string {
  return routePath(route) + window.location.search
}

/** Go to another screen without reloading the page. `replace` swaps the current history entry instead of adding one. */
export function navigate(route: Route, options: { replace?: boolean } = {}): void {
  const target = hrefFor(route)
  if (target === window.location.pathname + window.location.search) return

  if (options.replace) window.history.replaceState(null, '', target)
  else window.history.pushState(null, '', target)

  window.dispatchEvent(new Event(NAVIGATE_EVENT))
  window.scrollTo(0, 0)
}
