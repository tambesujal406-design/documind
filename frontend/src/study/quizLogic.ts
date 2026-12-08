// The rules of the quiz, with no React in them so they can be tested alone.

import type { QuizQuestion } from './types.ts'

/** The answers given so far: question id → option id. */
export type Answers = Readonly<Record<string, string>>

export function isCorrect(question: QuizQuestion, optionId: string): boolean {
  return question.correctOptionId === optionId
}

/** How many questions were answered correctly. A question with no answer counts as wrong. */
export function scoreOf(questions: readonly QuizQuestion[], answers: Answers): number {
  return questions.filter((question) => answers[question.id] === question.correctOptionId).length
}

/** The wording of an option, or an empty string if there is no such option. */
export function optionText(question: QuizQuestion, optionId: string | undefined): string {
  return question.options.find((option) => option.id === optionId)?.text ?? ''
}

/** A, B, C, D for the first four options. */
export function optionLetter(index: number): string {
  return String.fromCharCode(65 + index)
}

/** A short line to go with the score. */
export function verdictFor(score: number, total: number): string {
  if (total > 0 && score === total) return 'Full marks. Well done.'
  if (total > 0 && score / total >= 0.6) return 'Good work. Look again at the ones you missed.'
  return 'Keep going. Read the explanations for the ones you missed, then take the quiz again.'
}
