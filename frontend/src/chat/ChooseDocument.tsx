import { MessageSquare } from 'lucide-react'
import { DocumentChooser } from '../generated/DocumentChooser.tsx'
import type { DocumentsState } from '../documents/useDocuments.ts'

/** The page at /chat: pick which document to ask about. Only documents that are Ready can be chatted with. */
export function ChooseDocument({ state, onReload }: { state: DocumentsState; onReload: () => void }) {
  return (
    <DocumentChooser
      state={state}
      onReload={onReload}
      title="Chat"
      intro="Choose a document to ask about. Answers come only from that document, and every claim points to the page it came from."
      icon={MessageSquare}
      emptyTitle="Nothing to chat with yet"
      emptyText={(someStillPreparing) =>
        someStillPreparing
          ? 'Your documents are still being prepared. A document can be chatted with once it is Ready.'
          : 'Upload a PDF first. Once it is Ready you can ask it questions here.'
      }
      listLabel="Documents you can chat with"
      actionLabel="Ask questions"
      routeFor={(documentId) => ({ name: 'chat', documentId })}
    />
  )
}
