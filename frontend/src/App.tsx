import { FileText } from 'lucide-react'
import { AppShell } from './components/AppShell.tsx'

/** One colour sample in the design preview. The class is written out in full so Tailwind can find it. */
function Swatch({ name, fill }: { name: string; fill: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden="true" className={`h-9 w-9 shrink-0 rounded-lg border border-line ${fill}`} />
      <span className="text-sm text-ink-soft">{name}</span>
    </div>
  )
}

function App() {
  return (
    <AppShell>
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Documents
        </h1>
        <p className="max-w-prose text-ink-soft">Understand Documents. Discover Intelligence.</p>
      </div>

      <section
        aria-labelledby="empty-title"
        className="mt-8 flex flex-col items-center gap-4 rounded-card border border-dashed border-line bg-surface px-6 py-14 text-center shadow-card"
      >
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand-strong">
          <FileText className="h-7 w-7" aria-hidden="true" />
        </span>
        <h2 id="empty-title" className="font-display text-xl font-semibold text-ink">
          No documents yet
        </h2>
        <p className="max-w-md text-ink-soft">
          Uploading PDFs arrives in an upcoming step. Until then this page previews the app layout
          and the design language.
        </p>
        <button
          type="button"
          disabled
          className="mt-2 cursor-not-allowed rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg opacity-50"
        >
          Upload PDF
        </button>
      </section>

      <section
        aria-labelledby="preview-title"
        className="mt-8 rounded-card border border-line bg-surface p-6 shadow-card"
      >
        <div className="flex items-center gap-2">
          <h2 id="preview-title" className="font-display text-xl font-semibold text-ink">
            Design language
          </h2>
          <span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] font-medium text-ink-soft">
            Temporary preview
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
          <Swatch name="Brand" fill="bg-brand" />
          <Swatch name="Highlighter" fill="bg-mark" />
          <Swatch name="Success" fill="bg-ok" />
          <Swatch name="Warning" fill="bg-warn" />
          <Swatch name="Error" fill="bg-bad" />
        </div>

        <p className="mt-6 max-w-prose leading-relaxed text-ink">
          Example answer text, with citations that point back into the document{' '}
          <span className="rounded-md bg-mark/40 px-1.5 py-0.5 text-xs font-semibold text-mark-ink dark:bg-mark/25">
            p. 12
          </span>{' '}
          and{' '}
          <span className="rounded-md bg-mark/40 px-1.5 py-0.5 text-xs font-semibold text-mark-ink dark:bg-mark/25">
            p. 14
          </span>
          .
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover"
          >
            Primary action
          </button>
          <button
            type="button"
            className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
          >
            Secondary
          </button>
          <span className="text-sm text-ink-faint">Press Tab to see the keyboard focus ring.</span>
        </div>
      </section>
    </AppShell>
  )
}

export default App
