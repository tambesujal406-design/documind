import { useEffect } from 'react'

/** Set the browser tab's title for the current screen, for example "Chat · DocuMind". */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = `${title} · DocuMind`
  }, [title])
}
