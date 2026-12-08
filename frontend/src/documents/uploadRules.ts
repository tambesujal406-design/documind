import { formatBytes } from './format.ts'

// The upload limits, as the screen shows them. They are the provisional defaults of TD-006.
// The server enforces its own values (set in its .env) and always has the last word; these
// copies only let the page say "no" at once, before a large file is sent. When the backend
// can report its limits (Phase 3), these constants are replaced by what it reports.
export const MAX_FILE_BYTES = 25 * 1024 * 1024
export const MAX_DOCUMENTS = 50

export const LIMIT_MESSAGE = `You have reached the limit of ${MAX_DOCUMENTS} documents. Delete one to upload another.`

export type FileCheck = { ok: true } | { ok: false; message: string }

const PDF_MAGIC = '%PDF-'

/** A file name short enough to sit inside a message. */
export function shortName(name: string): string {
  return name.length > 60 ? `${name.slice(0, 57)}…` : name
}

function reject(message: string): FileCheck {
  return { ok: false, message }
}

/**
 * The quick checks the page can do alone: a .pdf name, not empty, not too big, and the first
 * bytes really are "%PDF-" (the rule in TD-006; the declared type is ignored). The server repeats
 * these and adds the ones the page cannot do, such as opening the file and refusing encrypted PDFs.
 */
export async function checkPdfFile(file: File): Promise<FileCheck> {
  const label = `“${shortName(file.name)}”`

  if (!file.name.toLowerCase().endsWith('.pdf')) {
    return reject(`${label} is not a PDF. Only .pdf files can be uploaded.`)
  }
  if (file.size === 0) {
    return reject(`${label} is empty.`)
  }
  if (file.size > MAX_FILE_BYTES) {
    return reject(
      `${label} is ${formatBytes(file.size)}. The limit is ${formatBytes(MAX_FILE_BYTES)} per file.`,
    )
  }

  const head = new Uint8Array(await file.slice(0, PDF_MAGIC.length).arrayBuffer())
  const looksLikePdf = Array.from(PDF_MAGIC).every((character, index) => head[index] === character.charCodeAt(0))
  if (!looksLikePdf) {
    return reject(`${label} does not look like a real PDF, even though its name ends in .pdf.`)
  }

  return { ok: true }
}
