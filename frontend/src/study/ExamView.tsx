import { useId, useState } from 'react'
import { CitedText } from '../generated/CitedText.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import { formatMarks, totalMarks } from './marks.ts'
import type { ExamQuestion } from './types.ts'

type QuestionProps = {
  question: ExamQuestion
  number: number
  shown: boolean
  onToggle: () => void
  source: SourceController
}

function Question({ question, number, shown, onToggle, source }: QuestionProps) {
  const answerId = useId()

  return (
    <li className="rounded-card border border-line bg-surface p-5 shadow-card">
      <p className="text-sm font-medium text-ink-soft">
        Question {number} · {formatMarks(question.marks)}
      </p>
      <p className="mt-1 break-words font-display text-lg font-semibold leading-snug text-ink">{question.question}</p>

      <button
        type="button"
        aria-expanded={shown}
        aria-controls={answerId}
        onClick={onToggle}
        className="mt-4 rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-sunken"
      >
        {shown ? 'Hide model answer' : 'Show model answer'}
      </button>

      <div id={answerId} hidden={!shown} className="mt-4 rounded-lg bg-sunken p-4">
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-ink-soft">Model answer</p>
        <p className="leading-relaxed text-ink">
          <CitedText cited={question.answer} itemId={`exam-${question.id}`} source={source} />
        </p>
      </div>
    </li>
  )
}

type Props = {
  questions: readonly ExamQuestion[]
  source: SourceController
}

/** Exam-style questions with their marks. The model answer stays hidden until asked for, so you can try first. */
export function ExamView({ questions, source }: Props) {
  const [shown, setShown] = useState<ReadonlySet<string>>(new Set())

  if (questions.length === 0) {
    return <p className="rounded-card border border-line bg-surface p-5 text-ink-soft">There are no exam questions.</p>
  }

  const toggle = (id: string) =>
    setShown((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">
        {questions.length} {questions.length === 1 ? 'question' : 'questions'} · {formatMarks(totalMarks(questions))} in total. Write your own
        answer first, then check it against the model answer.
      </p>
      <ol className="flex flex-col gap-4">
        {questions.map((question, index) => (
          <Question
            key={question.id}
            question={question}
            number={index + 1}
            shown={shown.has(question.id)}
            onToggle={() => toggle(question.id)}
            source={source}
          />
        ))}
      </ol>
    </div>
  )
}
