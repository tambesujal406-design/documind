// The screens of the app and the addresses they live at. Plain functions with no React in them,
// so they can be tested alone. (See TD-024 for why this is a small file and not React Router.)

export type Route =
  | { name: 'documents' }
  /** `documentId` is null on the page that asks which document to chat with. */
  | { name: 'chat'; documentId: string | null }
  | { name: 'notFound' }

export const DOCUMENTS_ROUTE: Route = { name: 'documents' }

/** The address path for a screen, for example `/chat/doc-1`. */
export function routePath(route: Route): string {
  switch (route.name) {
    case 'documents':
      return '/'
    case 'chat':
      return route.documentId === null ? '/chat' : `/chat/${encodeURIComponent(route.documentId)}`
    case 'notFound':
      return '/'
  }
}

/** Which screen an address path belongs to. A trailing slash is ignored. Unknown paths are `notFound`. */
export function parseRoute(pathname: string): Route {
  const segments = pathname.split('/').filter((segment) => segment !== '')

  if (segments.length === 0) return { name: 'documents' }

  if (segments[0] === 'chat') {
    if (segments.length === 1) return { name: 'chat', documentId: null }
    if (segments.length === 2) {
      try {
        return { name: 'chat', documentId: decodeURIComponent(segments[1]) }
      } catch {
        // A malformed escape such as "%E0%A4%A" is just an unknown address.
        return { name: 'notFound' }
      }
    }
  }

  return { name: 'notFound' }
}
