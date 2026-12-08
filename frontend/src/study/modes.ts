import type { ComponentType } from 'react'
import { BookOpen, ClipboardList, Layers, ListChecks } from 'lucide-react'
import type { StudyMode } from '../router/route.ts'

type IconType = ComponentType<{ className?: string; 'aria-hidden'?: 'true' }>

/** The words and icon for each kind of study material. */
export type ModeInfo = {
  /** The tab's name. */
  label: string
  /** What it is called in a sentence, in lower case ("quiz"). */
  noun: string
  icon: IconType
  idleTitle: string
  idleText: string
  createLabel: string
  workingText: string
}

export const MODES: Record<StudyMode, ModeInfo> = {
  quiz: {
    label: 'Quiz',
    noun: 'quiz',
    icon: ListChecks,
    idleTitle: 'No quiz yet',
    idleText:
      'Create multiple-choice questions from this document. After each answer you see why it is right, and the page it came from.',
    createLabel: 'Create quiz',
    workingText: 'Writing quiz questions…',
  },
  flashcards: {
    label: 'Flashcards',
    noun: 'flashcards',
    icon: Layers,
    idleTitle: 'No flashcards yet',
    idleText: 'Create flashcards with a question on the front and the answer, with its page, on the back.',
    createLabel: 'Create flashcards',
    workingText: 'Making flashcards…',
  },
  exam: {
    label: 'Exam questions',
    noun: 'exam questions',
    icon: ClipboardList,
    idleTitle: 'No exam questions yet',
    idleText: 'Create exam-style questions with their marks, and a model answer to compare your own with.',
    createLabel: 'Create exam questions',
    workingText: 'Writing exam questions…',
  },
  notes: {
    label: 'Revision notes',
    noun: 'revision notes',
    icon: BookOpen,
    idleTitle: 'No revision notes yet',
    idleText: 'Create short revision notes grouped by topic, with every point linked to its page.',
    createLabel: 'Create revision notes',
    workingText: 'Writing revision notes…',
  },
}
