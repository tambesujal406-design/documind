// The shapes the chat screen works with. They mirror the planned API (TD-003 `messages` and
// `message_citations`, TD-005 citation integrity), so Phase 6 replaces the pretend server without
// rewriting the screens.

/**
 * One place in a document that an answer relies on.
 *
 * TD-005: the model only returns labels such as "S1". The server checks them against the passages it
 * actually retrieved and fills in the document, page and quoted text from its own database. The
 * screen therefore never builds a page number itself: it shows what the server sent, and a label
 * with no matching citation is not shown as a citation at all (see `splitAnswer`).
 */
export type Citation = {
  /** "S1", "S2", ...: the label used inside the answer text, like `[S1]`. */
  label: string
  documentId: string
  documentName: string
  /** The page in the PDF, counting from 1. */
  page: number
  /** The passage as it appears in the document (not written by the AI). */
  snippet: string
}

export type UserMessage = {
  id: string
  role: 'user'
  text: string
  createdAt: string
}

export type AssistantMessage = {
  id: string
  role: 'assistant'
  /** `not_found` means nothing relevant was found, so there is no answer and no sources (TD-005's relevance gate). */
  kind: 'answer' | 'not_found'
  /** The AI's own words, with `[S1]`-style labels where it relied on a passage. */
  text: string
  citations: Citation[]
  createdAt: string
}

export type ChatMessage = UserMessage | AssistantMessage
