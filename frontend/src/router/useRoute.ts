import { useMemo, useSyncExternalStore } from 'react'
import { NAVIGATE_EVENT } from './navigate.ts'
import { parseRoute, type Route } from './route.ts'

function subscribe(onChange: () => void): () => void {
  // "popstate" is the browser's Back and Forward buttons. The other event comes from navigate().
  window.addEventListener('popstate', onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}

const currentPath = () => window.location.pathname

/** The screen the address bar points at. It updates by itself when the address changes. */
export function useRoute(): Route {
  const pathname = useSyncExternalStore(subscribe, currentPath)
  return useMemo(() => parseRoute(pathname), [pathname])
}
