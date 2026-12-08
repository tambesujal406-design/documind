import { CitedText } from '../generated/CitedText.tsx'
import { ResultSection } from '../generated/ResultSection.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import { pageRange } from './pageRange.ts'
import type { SummaryContent } from './types.ts'

type Props = {
  summary: SummaryContent
  source: SourceController
}

/** A finished summary: the overview, the key points, each section, and the terms the document uses. */
export function SummaryView({ summary, source }: Props) {
  return (
    <>
      <ResultSection title="Overview">
        <p className="leading-relaxed text-ink">
          <CitedText cited={summary.overview} itemId="overview" source={source} />
        </p>
      </ResultSection>

      {summary.keyPoints.length > 0 && (
        <ResultSection title="Key points">
          <ul className="flex list-disc flex-col gap-3 pl-5 leading-relaxed text-ink marker:text-brand">
            {summary.keyPoints.map((point, index) => (
              <li key={index}>
                <CitedText cited={point} itemId={`point-${index}`} source={source} />
              </li>
            ))}
          </ul>
        </ResultSection>
      )}

      {summary.sections.length > 0 && (
        <ResultSection title="Section by section">
          <ol className="flex flex-col gap-5">
            {summary.sections.map((section) => (
              <li key={section.id}>
                <h3 className="font-medium text-ink">
                  {section.title}
                  <span className="ml-2 text-sm font-normal text-ink-soft">{pageRange(section.firstPage, section.lastPage)}</span>
                </h3>
                <p className="mt-1 leading-relaxed text-ink">
                  <CitedText cited={section.summary} itemId={`section-${section.id}`} source={source} />
                </p>
              </li>
            ))}
          </ol>
        </ResultSection>
      )}

      {summary.terms.length > 0 && (
        <ResultSection title="Key terms">
          <dl className="flex flex-col gap-4">
            {summary.terms.map((term) => (
              <div key={term.id}>
                <dt className="font-medium text-ink">{term.term}</dt>
                <dd className="mt-0.5 leading-relaxed text-ink">
                  <CitedText cited={term.meaning} itemId={`term-${term.id}`} source={source} />
                </dd>
              </div>
            ))}
          </dl>
        </ResultSection>
      )}
    </>
  )
}
