import { Link } from './router/Link.tsx'
import { usePageTitle } from './usePageTitle.ts'

/** Shown for an address that is not a screen of the app. */
export function NotFoundPage() {
  usePageTitle('Page not found')

  return (
    <div className="flex flex-col items-start gap-3">
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Page not found</h1>
      <p className="max-w-prose text-ink-soft">There is nothing at this address. It may have been typed wrongly.</p>
      <Link
        to={{ name: 'documents' }}
        className="mt-2 inline-flex items-center rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
      >
        Go to Documents
      </Link>
    </div>
  )
}
