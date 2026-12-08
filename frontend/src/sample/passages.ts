// Sample text standing in for what a real PDF would give. It is shared by the pretend servers of the chat
// (chat/mockChat.ts) and of the summaries, comparison and study screens (generated/mockGenerated.ts), so
// that page 41 of the sample "Operating Systems Notes" quotes the same words everywhere.
//
// The passages were written for this sample. Nothing here reads a PDF or calls an AI. The whole
// `sample/` folder is deleted together with the pretend servers (Phases 6 to 8).

import type { Citation } from '../chat/types.ts'
import type { Cited } from '../generated/types.ts'

export type Passage = { page: number; snippet: string }

export const INTRO_A: Passage = {
  page: 3,
  snippet:
    'An operating system is the software that manages a computer’s hardware and provides common services to programs. Its main goals are to make the computer convenient to use and to use the hardware efficiently.',
}
export const PROCESS_A: Passage = {
  page: 9,
  snippet:
    'A process is a program in execution. A thread is a basic unit of CPU utilisation; threads belonging to the same process share its code, data and open files.',
}
export const PROCESS_B: Passage = {
  page: 12,
  snippet:
    'Creating a thread is much cheaper than creating a process, and switching between threads of one process involves less work than a full process context switch.',
}
export const SCHEDULING_A: Passage = {
  page: 23,
  snippet:
    'In round-robin scheduling each process receives the CPU for one time quantum. If it has not finished when the quantum expires, it is preempted and placed at the tail of the ready queue.',
}
export const SCHEDULING_B: Passage = {
  page: 25,
  snippet:
    'The performance of round-robin depends heavily on the size of the quantum. If the quantum is very large the policy degenerates to FCFS; if it is very small, the overhead of context switching dominates.',
}
export const RACE_A: Passage = {
  page: 31,
  snippet:
    'A race condition occurs when several processes access and manipulate the same data concurrently and the outcome depends on the particular order in which the accesses take place.',
}
export const SYNC_A: Passage = {
  page: 33,
  snippet:
    'A semaphore is an integer variable that, apart from initialisation, is accessed only through two atomic operations, wait and signal. Semaphores are used to solve the critical-section problem and to synchronise cooperating processes.',
}
export const DEADLOCK_A: Passage = {
  page: 41,
  snippet:
    'A deadlock can arise only if four conditions hold simultaneously in a system: mutual exclusion, hold and wait, no preemption, and circular wait.',
}
export const DEADLOCK_B: Passage = {
  page: 43,
  snippet:
    'Deadlock prevention works by ensuring that at least one of the four necessary conditions can never hold. Imposing a total ordering on resource types makes a circular wait impossible.',
}
export const PAGING_A: Passage = {
  page: 57,
  snippet:
    'Paging divides physical memory into fixed-size blocks called frames and logical memory into blocks of the same size called pages. When a process runs, its pages can be loaded into any available frames.',
}
export const PAGING_B: Passage = {
  page: 61,
  snippet:
    'The translation look-aside buffer (TLB) is a small, fast associative cache of page-table entries. A TLB hit avoids the extra memory access that a page-table lookup would otherwise need.',
}
export const VIRTUAL_A: Passage = {
  page: 65,
  snippet:
    'Virtual memory lets a process run even when only part of it is in memory. When a page that is not in memory is referenced, a page fault occurs and the operating system brings the page in from disk.',
}

/** The citations for a list of passages, labelled S1, S2, ... in the order given (TD-005). */
export function toCitations(documentId: string, documentName: string, passages: readonly Passage[]): Citation[] {
  return passages.map((passage, index) => ({
    label: `S${index + 1}`,
    documentId,
    documentName,
    page: passage.page,
    snippet: passage.snippet,
  }))
}

/** A piece of AI-written text: `[S1]` in the text points at the first passage, `[S2]` at the second, and so on. */
export function cited(documentId: string, documentName: string, text: string, ...passages: Passage[]): Cited {
  return { text, citations: toCitations(documentId, documentName, passages) }
}
