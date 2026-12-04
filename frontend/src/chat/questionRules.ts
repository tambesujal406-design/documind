/** The longest question that can be sent. Provisional (TD-024): a few paragraphs, well inside what a model accepts. */
export const MAX_QUESTION_CHARS = 2000

/** The question to send, or null when there is nothing to send (empty or only spaces). */
export function cleanQuestion(text: string): string | null {
  const trimmed = text.trim()
  if (trimmed === '') return null
  return trimmed.length > MAX_QUESTION_CHARS ? trimmed.slice(0, MAX_QUESTION_CHARS) : trimmed
}
