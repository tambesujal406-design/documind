import { NotAvailable as GenericNotAvailable } from '../generated/NotAvailable.tsx'

type Props = {
  /** Why the document cannot be chatted with. */
  reason: 'missing' | 'not-ready'
}

/** Shown at /chat/<id> when the document does not exist (or was deleted), or is not Ready yet. */
export function NotAvailable({ reason }: Props) {
  return <GenericNotAvailable reason={reason} doing="chat with" chooserRoute={{ name: 'chat', documentId: null }} />
}
