import type { ExamQuestion } from './types.ts'

/** "1 mark", "6 marks". */
export function formatMarks(marks: number): string {
  return marks === 1 ? '1 mark' : `${marks} marks`
}

export function totalMarks(questions: readonly ExamQuestion[]): number {
  return questions.reduce((sum, question) => sum + question.marks, 0)
}
