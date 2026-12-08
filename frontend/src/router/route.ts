// The screens of the app and the addresses they live at. Plain functions with no React in them,
// so they can be tested alone. (See TD-024 for why this is a small file and not React Router.)

/** The four kinds of study material, in the order they are shown. */
export const STUDY_MODES = ['quiz', 'flashcards', 'exam', 'notes'] as const
export type StudyMode = (typeof STUDY_MODES)[number]

export function isStudyMode(value: string): value is StudyMode {
  return (STUDY_MODES as readonly string[]).includes(value)
}

export type Route =
  | { name: 'documents' }
  /** `documentId` is null on the page that asks which document to chat with. */
  | { name: 'chat'; documentId: string | null }
  | { name: 'summaries'; documentId: string | null }
  /** `documentIds` is the two documents being compared, in order, or null before both are chosen. */
  | { name: 'compare'; documentIds: readonly [string, string] | null }
  /** `mode` is null when the address names no kind of study material, which shows the first one. */
  | { name: 'study'; documentId: string | null; mode: StudyMode | null }
  | { name: 'notFound' }

export const DOCUMENTS_ROUTE: Route = { name: 'documents' }

const encode = encodeURIComponent

/** The address path for a screen, for example `/chat/doc-1`. */
export function routePath(route: Route): string {
  switch (route.name) {
    case 'documents':
      return '/'
    case 'chat':
      return route.documentId === null ? '/chat' : `/chat/${encode(route.documentId)}`
    case 'summaries':
      return route.documentId === null ? '/summaries' : `/summaries/${encode(route.documentId)}`
    case 'compare':
      return route.documentIds === null
        ? '/compare'
        : `/compare/${encode(route.documentIds[0])}/${encode(route.documentIds[1])}`
    case 'study':
      if (route.documentId === null) return '/study'
      return route.mode === null
        ? `/study/${encode(route.documentId)}`
        : `/study/${encode(route.documentId)}/${route.mode}`
    case 'notFound':
      return '/'
  }
}

/** A path segment turned back into text, or null when it is a broken escape such as "%E0%A4%A". */
function decode(segment: string): string | null {
  try {
    return decodeURIComponent(segment)
  } catch {
    return null
  }
}

/** Which screen an address path belongs to. A trailing slash is ignored. Unknown paths are `notFound`. */
export function parseRoute(pathname: string): Route {
  const segments = pathname.split('/').filter((segment) => segment !== '')
  const notFound: Route = { name: 'notFound' }

  if (segments.length === 0) return { name: 'documents' }

  const [screen, ...rest] = segments

  if (screen === 'chat' || screen === 'summaries') {
    if (rest.length === 0) return { name: screen, documentId: null }
    if (rest.length === 1) {
      const documentId = decode(rest[0])
      return documentId === null ? notFound : { name: screen, documentId }
    }
    return notFound
  }

  if (screen === 'compare') {
    if (rest.length === 0) return { name: 'compare', documentIds: null }
    if (rest.length === 2) {
      const first = decode(rest[0])
      const second = decode(rest[1])
      return first === null || second === null ? notFound : { name: 'compare', documentIds: [first, second] }
    }
    return notFound
  }

  if (screen === 'study') {
    if (rest.length === 0) return { name: 'study', documentId: null, mode: null }
    if (rest.length > 2) return notFound
    const documentId = decode(rest[0])
    if (documentId === null) return notFound
    if (rest.length === 1) return { name: 'study', documentId, mode: null }
    return isStudyMode(rest[1]) ? { name: 'study', documentId, mode: rest[1] } : notFound
  }

  return notFound
}
