import { useEffect, useState } from 'react'

/** What the person chose. "system" means: follow the operating system. */
export type ThemePreference = 'light' | 'dark' | 'system'

// Also used by the inline script in index.html, so change both together.
const STORAGE_KEY = 'documind-theme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function isPreference(value: unknown): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

/** Read the saved choice. Storage can be blocked (private windows, some settings), so it is guarded. */
function readPreference(): ThemePreference {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    return isPreference(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

function savePreference(preference: ThemePreference): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, preference)
  } catch {
    // Not saved: the choice still works until the page is closed.
  }
}

/** Put the "dark" class on <html> (or take it off), which switches every colour token in index.css. */
function applyTheme(preference: ThemePreference): void {
  const dark =
    preference === 'dark' || (preference === 'system' && window.matchMedia(DARK_QUERY).matches)
  document.documentElement.classList.toggle('dark', dark)
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

/** The current theme choice, and a way to change it. The choice is remembered in this browser. */
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readPreference)

  useEffect(() => {
    applyTheme(preference)
    savePreference(preference)

    if (preference !== 'system') return

    // While following the operating system, react when it switches (for example at sunset).
    const query = window.matchMedia(DARK_QUERY)
    const onChange = () => applyTheme('system')
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [preference])

  return { preference, setPreference } as const
}
