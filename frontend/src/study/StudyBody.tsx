import type { ReactNode } from 'react'
import { GenerationView } from '../generated/GenerationView.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import type { StudyMode } from '../router/route.ts'
import { ExamView } from './ExamView.tsx'
import { FlashcardsView } from './FlashcardsView.tsx'
import { MODES } from './modes.ts'
import { NotesView } from './NotesView.tsx'
import { QuizView } from './QuizView.tsx'
import type { StudySets } from './types.ts'
import { useStudySet } from './useStudySet.ts'

type RunnerProps<M extends StudyMode> = {
  documentId: string
  mode: M
  children: (material: StudySets[M]) => ReactNode
}

/** Loads (or creates) one kind of study material for a document and shows it in the matching view. */
function ModeRunner<M extends StudyMode>({ documentId, mode, children }: RunnerProps<M>) {
  const { state, start, reload } = useStudySet(documentId, mode)
  const info = MODES[mode]

  return (
    <GenerationView
      state={state}
      noun={info.noun}
      icon={info.icon}
      idleTitle={info.idleTitle}
      idleText={info.idleText}
      createLabel={info.createLabel}
      workingText={info.workingText}
      onCreate={start}
      onReload={reload}
    >
      {(stored) => children(stored.value)}
    </GenerationView>
  )
}

type Props = {
  documentId: string
  mode: StudyMode
  source: SourceController
}

/** The material for the chosen kind. The caller gives it a `key` of document and kind, so a change starts it afresh. */
export function StudyBody({ documentId, mode, source }: Props) {
  switch (mode) {
    case 'quiz':
      return (
        <ModeRunner documentId={documentId} mode="quiz">
          {(questions) => <QuizView questions={questions} source={source} />}
        </ModeRunner>
      )
    case 'flashcards':
      return (
        <ModeRunner documentId={documentId} mode="flashcards">
          {(cards) => <FlashcardsView cards={cards} source={source} />}
        </ModeRunner>
      )
    case 'exam':
      return (
        <ModeRunner documentId={documentId} mode="exam">
          {(questions) => <ExamView questions={questions} source={source} />}
        </ModeRunner>
      )
    case 'notes':
      return (
        <ModeRunner documentId={documentId} mode="notes">
          {(groups) => <NotesView groups={groups} source={source} />}
        </ModeRunner>
      )
  }
}
