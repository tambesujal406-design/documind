import { CitedText } from '../generated/CitedText.tsx'
import type { Cited } from '../generated/types.ts'
import { ResultSection } from '../generated/ResultSection.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import type { ComparisonContent } from './types.ts'

type Props = {
  comparison: ComparisonContent
  firstName: string
  secondName: string
  source: SourceController
}

function BulletList({ items, prefix, source, empty }: { items: Cited[]; prefix: string; source: SourceController; empty: string }) {
  if (items.length === 0) return <p className="text-ink-soft">{empty}</p>

  return (
    <ul className="flex list-disc flex-col gap-3 pl-5 leading-relaxed text-ink marker:text-brand">
      {items.map((item, index) => (
        <li key={index}>
          <CitedText cited={item} itemId={`${prefix}-${index}`} source={source} />
        </li>
      ))}
    </ul>
  )
}

/** A finished comparison: which document is which, the overview, what they share, where they differ, and what only one covers. */
export function ComparisonView({ comparison, firstName, secondName, source }: Props) {
  return (
    <>
      <dl className="grid gap-3 sm:grid-cols-2">
        <div className="min-w-0 rounded-card border border-line bg-surface px-4 py-3">
          <dt className="text-xs font-medium text-ink-soft">First document</dt>
          <dd className="break-words font-medium text-ink">{firstName}</dd>
        </div>
        <div className="min-w-0 rounded-card border border-line bg-surface px-4 py-3">
          <dt className="text-xs font-medium text-ink-soft">Second document</dt>
          <dd className="break-words font-medium text-ink">{secondName}</dd>
        </div>
      </dl>

      <ResultSection title="Overview">
        <p className="leading-relaxed text-ink">
          <CitedText cited={comparison.overview} itemId="overview" source={source} />
        </p>
      </ResultSection>

      <ResultSection title="What they have in common">
        <BulletList items={comparison.similarities} prefix="similarity" source={source} empty="No clear similarities were found." />
      </ResultSection>

      <ResultSection title="Where they differ">
        {comparison.differences.length === 0 ? (
          <p className="text-ink-soft">No clear differences were found.</p>
        ) : (
          <ul className="flex flex-col gap-5">
            {comparison.differences.map((row) => (
              <li key={row.id}>
                <h3 className="font-medium text-ink">{row.aspect}</h3>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <div className="min-w-0 rounded-lg bg-sunken p-3">
                    <p className="mb-1 text-xs font-medium text-ink-soft">First document</p>
                    <p className="leading-relaxed text-ink">
                      <CitedText cited={row.first} itemId={`difference-${row.id}-first`} source={source} />
                    </p>
                  </div>
                  <div className="min-w-0 rounded-lg bg-sunken p-3">
                    <p className="mb-1 text-xs font-medium text-ink-soft">Second document</p>
                    <p className="leading-relaxed text-ink">
                      <CitedText cited={row.second} itemId={`difference-${row.id}-second`} source={source} />
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </ResultSection>

      <div className="grid gap-6 sm:grid-cols-2">
        <ResultSection title="Only in the first document">
          <BulletList items={comparison.onlyInFirst} prefix="only-first" source={source} empty="Nothing only the first covers was found." />
        </ResultSection>
        <ResultSection title="Only in the second document">
          <BulletList items={comparison.onlyInSecond} prefix="only-second" source={source} empty="Nothing only the second covers was found." />
        </ResultSection>
      </div>
    </>
  )
}
