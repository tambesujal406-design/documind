import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type MouseEvent,
  type ReactNode,
} from 'react'
import {
  ArrowLeftRight,
  FileText,
  GraduationCap,
  ListChecks,
  Menu,
  MessageSquare,
  X,
} from 'lucide-react'
import { Link } from '../router/Link.tsx'
import type { Route } from '../router/route.ts'
import { useRoute } from '../router/useRoute.ts'
import { useTheme } from '../theme.ts'
import { BackendStatus } from './BackendStatus.tsx'
import { ThemeToggle } from './ThemeToggle.tsx'

type IconType = ComponentType<{ className?: string; 'aria-hidden'?: 'true' }>

type NavItem = {
  id: string
  label: string
  icon: IconType
  /** Where the item goes, or null when the screen is "planned": shown greyed out with a "Soon" tag and not clickable. */
  route: Route | null
}

// Later milestones give the remaining items a route as their screens are built (TD-024 explains the small router).
const NAV_ITEMS: readonly NavItem[] = [
  { id: 'documents', label: 'Documents', icon: FileText, route: { name: 'documents' } },
  { id: 'chat', label: 'Chat', icon: MessageSquare, route: { name: 'chat', documentId: null } },
  { id: 'summaries', label: 'Summaries', icon: ListChecks, route: null },
  { id: 'compare', label: 'Compare', icon: ArrowLeftRight, route: null },
  { id: 'study', label: 'Study mode', icon: GraduationCap, route: null },
]

const iconButton =
  'flex h-9 w-9 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-sunken hover:text-ink'

/** The logo: a page with one highlighted line. The amber bar is the same highlighter used for citations. */
function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-brand" />
      <path d="M10 5h8l6 6v14a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z" fill="#ffffff" />
      <path d="M18 5v6h6" fill="none" className="stroke-brand" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x="11" y="14.25" width="10" height="3.5" rx="1.25" className="fill-mark" />
      <path d="M12 21.5h8" fill="none" className="stroke-brand" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function Brand() {
  return (
    <div className="flex items-center gap-2.5">
      <BrandMark className="h-8 w-8 shrink-0" />
      <span className="font-display text-xl font-semibold tracking-tight text-ink">DocuMind</span>
    </div>
  )
}

/** Logo, navigation and connection status. Used twice: the fixed sidebar (wide screens) and the menu drawer (phones). */
function SidebarContent({ onClose }: { onClose?: () => void }) {
  const current = useRoute()

  return (
    <div className="flex h-full flex-col gap-6 px-4 py-5">
      <div className="flex items-center justify-between">
        <Brand />
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Close menu" className={iconButton}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>

      <nav aria-label="Main">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon, route }) => (
            <li key={id}>
              {route ? (
                <Link
                  to={route}
                  onNavigate={onClose}
                  aria-current={current.name === route.name ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    current.name === route.name
                      ? 'bg-brand-soft text-brand-strong'
                      : 'text-ink-soft hover:bg-sunken hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-faint"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {label}
                  <span className="ml-auto rounded-full bg-sunken px-2 py-0.5 text-[11px] font-medium text-ink-soft">
                    Soon
                  </span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto rounded-xl border border-line bg-canvas p-3">
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">Connection</p>
        <BackendStatus />
      </div>
    </div>
  )
}

/**
 * The frame around every screen: sidebar on wide screens, a menu drawer on phones,
 * a top bar with the theme switch, and the page content.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { preference, setPreference } = useTheme()
  const route = useRoute()
  const [menuOpen, setMenuOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const mainRef = useRef<HTMLElement>(null)
  const previousScreen = useRef(route.name)

  // The chat fills the whole height, with its own scrolling message list and a question box that stays
  // at the bottom. Every other screen is a normal scrolling page.
  const fill = route.name === 'chat'

  // After moving to another screen, put keyboard focus at the top of it, so screen-reader and keyboard
  // users start there. Not on the first load, and not when only the document in the address changes.
  useEffect(() => {
    if (previousScreen.current === route.name) return
    previousScreen.current = route.name
    mainRef.current?.focus()
  }, [route.name])

  // The drawer is a native <dialog>: the browser gives it a backdrop, traps keyboard
  // focus inside it and closes it on Escape. This effect only keeps it in step with state.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (menuOpen && !dialog.open) dialog.showModal()
    if (!menuOpen && dialog.open) dialog.close()
  }, [menuOpen])

  return (
    <div className="min-h-screen lg:flex">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-fg"
      >
        Skip to content
      </a>

      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-line bg-surface lg:block">
        <SidebarContent />
      </aside>

      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onClose={() => setMenuOpen(false)}
        onClick={(event: MouseEvent<HTMLDialogElement>) => {
          // A click on the dimmed area outside the drawer lands on the dialog itself.
          if (event.target === event.currentTarget) setMenuOpen(false)
        }}
        className="fixed inset-y-0 left-0 m-0 h-full max-h-none w-72 max-w-[85vw] border-r border-line bg-surface p-0 text-ink backdrop:bg-black/50 lg:hidden"
      >
        {menuOpen && <SidebarContent onClose={() => setMenuOpen(false)} />}
      </dialog>

      <div className={`flex min-w-0 flex-1 flex-col ${fill ? 'h-dvh' : ''}`}>
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur sm:px-6 lg:px-10">
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              aria-label="Open menu"
              aria-haspopup="dialog"
              onClick={() => setMenuOpen(true)}
              className={iconButton}
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <Brand />
          </div>
          <div className="ml-auto">
            <ThemeToggle preference={preference} onChange={setPreference} />
          </div>
        </header>

        <main
          id="content"
          ref={mainRef}
          tabIndex={-1}
          className={
            fill
              ? 'flex min-h-0 w-full flex-1 flex-col overflow-hidden focus:outline-none'
              : 'mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none sm:px-6 lg:px-10'
          }
        >
          {children}
        </main>
      </div>
    </div>
  )
}
