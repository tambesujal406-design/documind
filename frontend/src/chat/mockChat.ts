// A stand-in for the chat API, so the chat screen can be built and tried before the backend can read
// a PDF or call an AI model. Everything here is replaced by real requests in Phase 6 (TD-005), and
// this is the one file to delete then. It must not exist in a build that talks to a real backend.
//
// Nothing here reads a PDF or calls an AI. The "Operating Systems Notes" sample document has a few
// canned answers about deadlock, scheduling, paging and processes. Every other document gets one
// clearly-labelled sample answer. The conversations live in memory, so a page reload starts again.
//
// ?mock= words (see also ../mockSupport.ts, where `fast` makes everything about ten times quicker):
//   chat-empty  the sample document starts with no conversation (shows the suggested questions)
//   chat-error  every question fails
//
// Words to put in a question:
//   fail-temporary  the first time this exact question is asked it fails, and Retry then works
//   not-found       the answer is "not found in the document" (no sources)

import { fetchDocuments } from '../documents/documentsApi.ts'
import { latency, mockModes, pause } from '../mockSupport.ts'
import { cleanQuestion } from './questionRules.ts'
import type { AssistantMessage, ChatMessage, Citation } from './types.ts'

/** The sample document that has real-looking answers. */
const SAMPLE_DOCUMENT_ID = 'doc-1'

type Passage = { page: number; snippet: string }

// Short passages written for this sample. They stand in for text a real PDF would give.
const PROCESS_A: Passage = {
  page: 9,
  snippet:
    'A process is a program in execution. A thread is a basic unit of CPU utilisation; threads belonging to the same process share its code, data and open files.',
}
const PROCESS_B: Passage = {
  page: 12,
  snippet:
    'Creating a thread is much cheaper than creating a process, and switching between threads of one process involves less work than a full process context switch.',
}
const SCHEDULING_A: Passage = {
  page: 23,
  snippet:
    'In round-robin scheduling each process receives the CPU for one time quantum. If it has not finished when the quantum expires, it is preempted and placed at the tail of the ready queue.',
}
const SCHEDULING_B: Passage = {
  page: 25,
  snippet:
    'The performance of round-robin depends heavily on the size of the quantum. If the quantum is very large the policy degenerates to FCFS; if it is very small, the overhead of context switching dominates.',
}
const DEADLOCK_A: Passage = {
  page: 41,
  snippet:
    'A deadlock can arise only if four conditions hold simultaneously in a system: mutual exclusion, hold and wait, no preemption, and circular wait.',
}
const DEADLOCK_B: Passage = {
  page: 43,
  snippet:
    'Deadlock prevention works by ensuring that at least one of the four necessary conditions can never hold. Imposing a total ordering on resource types makes a circular wait impossible.',
}
const PAGING_A: Passage = {
  page: 57,
  snippet:
    'Paging divides physical memory into fixed-size blocks called frames and logical memory into blocks of the same size called pages. When a process runs, its pages can be loaded into any available frames.',
}
const PAGING_B: Passage = {
  page: 61,
  snippet:
    'The translation look-aside buffer (TLB) is a small, fast associative cache of page-table entries. A TLB hit avoids the extra memory access that a page-table lookup would otherwise need.',
}

type Rule = { matches: RegExp; text: string; passages: Passage[] }

// The first rule that matches the question wins.
const OPERATING_SYSTEMS_RULES: readonly Rule[] = [
  {
    matches: /deadlock/i,
    text: 'A deadlock can only happen when four conditions hold at the same time: mutual exclusion, hold and wait, no preemption and circular wait [S1]. Breaking any one of them prevents deadlock, which is why many systems order their resources so that a circular wait cannot form [S2].',
    passages: [DEADLOCK_A, DEADLOCK_B],
  },
  {
    matches: /schedul|round.?robin|quantum/i,
    text: 'Round-robin scheduling gives each ready process the CPU for a fixed time quantum and then moves it to the back of the ready queue [S1]. A very large quantum makes it behave like first-come, first-served, while a very small one wastes time on context switches [S2].',
    passages: [SCHEDULING_A, SCHEDULING_B],
  },
  {
    matches: /\bpag(e|es|ing)\b|tlb|virtual|memory/i,
    text: "With paging, physical memory is divided into fixed-size frames and a process's logical memory into pages of the same size, so a process can live in memory that is not contiguous [S1]. The page table maps each page to a frame, and a small cache called the TLB keeps recent translations so most lookups avoid a trip to memory [S2].",
    passages: [PAGING_A, PAGING_B],
  },
  {
    matches: /process|thread/i,
    text: "A process is a program in execution with its own address space, while threads are lightweight units of execution that share their process's memory and resources [S1]. Because threads share memory, creating them and switching between them is cheaper than it is for processes [S2].",
    passages: [PROCESS_A, PROCESS_B],
  },
  {
    matches: /about|summar|overview|key|main|point/i,
    text: 'These notes introduce the main ideas of an operating system: how processes and threads are managed [S1], how the CPU is shared between them by scheduling [S2], how deadlocks arise and are prevented [S3], and how memory is organised with paging [S4].',
    passages: [PROCESS_A, SCHEDULING_A, DEADLOCK_A, PAGING_A],
  },
]

let counter = 0
const nextId = () => `msg-${(counter += 1)}`

function toCitations(documentId: string, documentName: string, passages: readonly Passage[]): Citation[] {
  return passages.map((passage, index) => ({
    label: `S${index + 1}`,
    documentId,
    documentName,
    page: passage.page,
    snippet: passage.snippet,
  }))
}

function notFound(documentName: string): AssistantMessage {
  return {
    id: nextId(),
    role: 'assistant',
    kind: 'not_found',
    text: `I couldn’t find an answer to that in “${documentName}”. Try rephrasing the question, or ask about something the document covers.`,
    citations: [],
    createdAt: new Date().toISOString(),
  }
}

/** What the pretend AI says to a question about a document. */
function answerFor(documentId: string, documentName: string, pageCount: number | null, question: string): AssistantMessage {
  if (/not-found/i.test(question)) return notFound(documentName)

  if (documentId === SAMPLE_DOCUMENT_ID) {
    const rule = OPERATING_SYSTEMS_RULES.find((candidate) => candidate.matches.test(question))
    if (!rule) return notFound(documentName)
    return {
      id: nextId(),
      role: 'assistant',
      kind: 'answer',
      text: rule.text,
      citations: toCitations(documentId, documentName, rule.passages),
      createdAt: new Date().toISOString(),
    }
  }

  // Any other document: one sample answer that says plainly it is a sample.
  const lastPage = Math.max(1, pageCount ?? 1)
  const passages: Passage[] = [1, Math.min(2, lastPage)].map((page) => ({
    page,
    snippet: `This is sample text standing in for a passage from page ${page} of “${documentName}”. Real passages are quoted from the PDF once the AI service is connected.`,
  }))
  return {
    id: nextId(),
    role: 'assistant',
    kind: 'answer',
    text: `This is a sample answer for “${documentName}”. Once the AI service is connected, answers are written from the document’s own text, and every claim points to the page it came from [S1][S2].`,
    citations: toCitations(documentId, documentName, passages),
    createdAt: new Date().toISOString(),
  }
}

// ---------------------------------------------------------------------------------------------
// The in-memory "database": one conversation per document.

const conversations = new Map<string, ChatMessage[]>()
const failedOnce = new Set<string>()

/** The first time a conversation is opened, the sample document gets two earlier questions. */
function conversationFor(documentId: string, documentName: string): ChatMessage[] {
  let messages = conversations.get(documentId)
  if (!messages) {
    messages = []
    if (documentId === SAMPLE_DOCUMENT_ID && !mockModes().has('chat-empty')) {
      for (const question of ['What are the four conditions for a deadlock?', 'How does round-robin scheduling work?']) {
        messages.push({ id: nextId(), role: 'user', text: question, createdAt: new Date(Date.now() - 3_600_000).toISOString() })
        messages.push(answerFor(documentId, documentName, null, question))
      }
    }
    conversations.set(documentId, messages)
  }
  return messages
}

async function findDocument(documentId: string, signal?: AbortSignal) {
  const documents = await fetchDocuments(signal, true)
  const found = documents.find((document) => document.id === documentId)
  if (!found) throw new Error('No such document')
  return found
}

// ---------------------------------------------------------------------------------------------
// The stand-ins for the API calls (GET /documents/{id}/messages and POST /documents/{id}/ask).

/** Stands in for loading a conversation's earlier messages. */
export async function fetchConversation(documentId: string, signal?: AbortSignal): Promise<ChatMessage[]> {
  await pause(latency(300), signal)
  const document = await findDocument(documentId, signal)
  return conversationFor(documentId, document.displayName).map((message) => ({ ...message }))
}

/** Stands in for asking a question. Resolves with the assistant's reply, which the server has also stored. */
export async function askQuestion(documentId: string, question: string, signal?: AbortSignal): Promise<AssistantMessage> {
  await pause(latency(1500), signal)

  const clean = cleanQuestion(question)
  if (clean === null) throw new Error('Empty question')

  if (mockModes().has('chat-error')) throw new Error('Mock failure')
  if (/fail-temporary/i.test(clean) && !failedOnce.has(clean)) {
    failedOnce.add(clean)
    throw new Error('Mock temporary failure')
  }

  const document = await findDocument(documentId, signal)
  if (document.status !== 'ready') throw new Error('The document is not ready')

  const messages = conversationFor(documentId, document.displayName)
  const reply = answerFor(documentId, document.displayName, document.pageCount, clean)
  messages.push({ id: nextId(), role: 'user', text: clean, createdAt: new Date().toISOString() }, reply)
  return { ...reply }
}
