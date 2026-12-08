import { useEffect, useRef, useState } from 'react'
import { Check, RotateCcw, X } from 'lucide-react'
import { CitedText } from '../generated/CitedText.tsx'
import type { SourceController } from '../generated/useOpenSource.ts'
import { isCorrect, optionLetter, optionText, scoreOf, verdictFor, type Answers } from './quizLogic.ts'
import type { QuizQuestion } from './types.ts'

const primaryButton =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-brand-fg transition-colors hover:bg-brand-hover'

type QuestionProps = {
  question: QuizQuestion
  position: number
  total: number
  chosen: string | undefined
  onChoose: (optionId: string) => void
  onNext: () => void
  /** Move keyboard focus to the question when it appears (not for the very first one). */
  focusOnShow: boolean
  source: SourceController
}

/** How one answer option looks. The state is also written in words and shown with an icon, never by colour alone. */
function optionClasses(state: 'open' | 'right' | 'wrong' | 'other'): string {
  const base = 'flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors'
  switch (state) {
    case 'open':
      return `${base} border-line bg-surface text-ink hover:border-brand hover:bg-brand-soft`
    case 'right':
      return `${base} border-ok bg-ok-soft text-ok-ink`
    case 'wrong':
      return `${base} border-bad bg-bad-soft text-bad-ink`
    case 'other':
      return `${base} border-line bg-surface text-ink-soft`
  }
}

function Question({ question, position, total, chosen, onChoose, onNext, focusOnShow, source }: QuestionProps) {
  const groupRef = useRef<HTMLFieldSetElement>(null)
  const answered = chosen !== undefined
  const right = chosen !== undefined && isCorrect(question, chosen)

  useEffect(() => {
    if (focusOnShow) groupRef.current?.focus()
  }, [focusOnShow])

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-ink-soft">
        Question {position} of {total}
      </p>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-sunken">
        <div className="h-full rounded-full bg-brand-strong transition-[width]" style={{ width: `${(position / total) * 100}%` }} />
      </div>

      <div className="rounded-card border border-line bg-surface p-5 shadow-card">
        <fieldset ref={groupRef} tabIndex={-1} className="m-0 min-w-0 border-0 p-0 focus:outline-none">
          <legend className="mb-4 w-full font-display text-xl font-semibold leading-snug text-ink">{question.question}</legend>

          <div className="flex flex-col gap-2">
            {question.options.map((option, index) => {
              const isChosen = chosen === option.id
              const isRight = option.id === question.correctOptionId
              const state = !answered ? 'open' : isRight ? 'right' : isChosen ? 'wrong' : 'other'

              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={answered ? isChosen : undefined}
                  aria-disabled={answered || undefined}
                  // After an answer the options are done with: they leave the Tab order, and the chosen one keeps focus.
                  tabIndex={answered && !isChosen ? -1 : undefined}
                  onClick={() => onChoose(option.id)}
                  className={optionClasses(state)}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold"
                  >
                    {optionLetter(index)}
                  </span>
                  <span className="min-w-0 flex-1 break-words">{option.text}</span>
                  {state === 'right' && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Correct answer
                    </span>
                  )}
                  {state === 'wrong' && (
                    <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium">
                      <X className="h-4 w-4" aria-hidden="true" />
                      Your answer
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div className={answered ? 'mt-4 flex flex-col gap-3 rounded-lg bg-sunken p-4' : undefined}>
          {/* Always on the page, so a screen reader announces the text when it appears. */}
          <p role="status" className="font-medium text-ink empty:hidden">
            {answered
              ? right
                ? 'Correct.'
                : `Not quite. The right answer is ${optionLetter(question.options.findIndex((o) => o.id === question.correctOptionId))}: ${optionText(question, question.correctOptionId)}`
              : ''}
          </p>
          {answered && (
            <>
              <p className="leading-relaxed text-ink">
                <CitedText cited={question.explanation} itemId={`quiz-${question.id}`} source={source} />
              </p>
              <div>
                <button type="button" onClick={onNext} className={primaryButton}>
                  {position === total ? 'See results' : 'Next question'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

type ResultsProps = {
  questions: readonly QuizQuestion[]
  answers: Answers
  onRestart: () => void
}

function Results({ questions, answers, onRestart }: ResultsProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)
  const score = scoreOf(questions, answers)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <section aria-labelledby="quiz-results" className="flex flex-col gap-5 rounded-card border border-line bg-surface p-5 shadow-card">
      <div>
        <h2
          id="quiz-results"
          ref={headingRef}
          tabIndex={-1}
          className="font-display text-2xl font-semibold text-ink focus:outline-none"
        >
          You scored {score} of {questions.length}
        </h2>
        <p className="mt-1 text-ink-soft">{verdictFor(score, questions.length)}</p>
      </div>

      <ol className="flex flex-col gap-3">
        {questions.map((question, index) => {
          const chosen = answers[question.id]
          const right = chosen !== undefined && isCorrect(question, chosen)

          return (
            <li key={question.id} className="rounded-lg bg-sunken p-4">
              <p className="font-medium text-ink">
                {index + 1}. {question.question}
              </p>
              <p className={`mt-2 inline-flex items-center gap-1 text-sm font-medium ${right ? 'text-ok-ink' : 'text-bad-ink'}`}>
                {right ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                {chosen === undefined ? 'Not answered' : right ? 'Correct' : 'Not correct'}
              </p>
              {!right && (
                <p className="mt-1 text-sm text-ink">
                  {chosen !== undefined && <>Your answer: {optionText(question, chosen)}. </>}
                  Right answer: {optionText(question, question.correctOptionId)}
                </p>
              )}
            </li>
          )
        })}
      </ol>

      <div>
        <button type="button" onClick={onRestart} className={primaryButton}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Take the quiz again
        </button>
      </div>
    </section>
  )
}

type Props = {
  questions: readonly QuizQuestion[]
  source: SourceController
}

/** One question at a time, with the answer and its explanation shown straight after it is chosen, then a score. */
export function QuizView({ questions, source }: Props) {
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [finished, setFinished] = useState(false)
  // Counts how often the quiz was started over, so the first question of a new round takes focus.
  const [round, setRound] = useState(0)

  if (questions.length === 0) {
    return <p className="rounded-card border border-line bg-surface p-5 text-ink-soft">This quiz has no questions.</p>
  }

  if (finished) {
    return (
      <Results
        questions={questions}
        answers={answers}
        onRestart={() => {
          source.close()
          setAnswers({})
          setIndex(0)
          setFinished(false)
          setRound((count) => count + 1)
        }}
      />
    )
  }

  const question = questions[index]
  const isLast = index === questions.length - 1

  return (
    <Question
      key={`${round}-${question.id}`}
      question={question}
      position={index + 1}
      total={questions.length}
      chosen={answers[question.id]}
      // The first answer to a question counts. Choosing again after it is shown does nothing.
      onChoose={(optionId) => {
        if (answers[question.id] === undefined) setAnswers({ ...answers, [question.id]: optionId })
      }}
      onNext={() => {
        // The passage open beside the explanation belongs to this question, so it closes with it.
        source.close()
        if (isLast) setFinished(true)
        else setIndex(index + 1)
      }}
      focusOnShow={index > 0 || round > 0}
      source={source}
    />
  )
}
