// What the four kinds of study material contain (Phase 8: generated as validated structured output and
// cached, TD-003 `study_sets`). Answers and explanations are `Cited`, so a student can check every
// claim against the page it came from (TD-005).

import type { Cited } from '../generated/types.ts'

export type QuizOption = { id: string; text: string }

export type QuizQuestion = {
  id: string
  question: string
  options: QuizOption[]
  /** The `id` of the right option. The screen marks the answer, so the key travels with the question. */
  correctOptionId: string
  explanation: Cited
}

export type Flashcard = {
  id: string
  front: string
  back: Cited
}

export type ExamQuestion = {
  id: string
  question: string
  marks: number
  /** A model answer to compare one's own with. */
  answer: Cited
}

export type NoteGroup = {
  id: string
  title: string
  points: Cited[]
}

/** The material for each kind. The keys are the same as `StudyMode` in `router/route.ts`. */
export type StudySets = {
  quiz: QuizQuestion[]
  flashcards: Flashcard[]
  exam: ExamQuestion[]
  notes: NoteGroup[]
}
