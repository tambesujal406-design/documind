import { CitedText } from '../generated/CitedText.tsx'
import { ResultSection } from '../generated/ResultSection.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import type { NoteGroup } from './types.ts'

type Props = {
  groups: readonly NoteGroup[]
  source: SourceController
}

/** Short revision notes, grouped by topic, each point with its page chips. */
export function NotesView({ groups, source }: Props) {
  if (groups.length === 0) {
    return <p className="rounded-card border border-line bg-surface p-5 text-ink-soft">There are no revision notes.</p>
  }

  return (
    <>
      {groups.map((group) => (
        <ResultSection key={group.id} title={group.title}>
          <ul className="flex list-disc flex-col gap-2 pl-5 leading-relaxed text-ink marker:text-brand">
            {group.points.map((point, index) => (
              <li key={index}>
                <CitedText cited={point} itemId={`note-${group.id}-${index}`} source={source} />
              </li>
            ))}
          </ul>
        </ResultSection>
      ))}
    </>
  )
}
