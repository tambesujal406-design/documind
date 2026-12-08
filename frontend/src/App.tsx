import { AppShell } from './components/AppShell.tsx'
import { ChatPage } from './chat/ChatPage.tsx'
import { ComparePage } from './compare/ComparePage.tsx'
import { DocumentsPage } from './documents/DocumentsPage.tsx'
import { NotFoundPage } from './NotFoundPage.tsx'
import { useRoute } from './router/useRoute.ts'
import { StudyPage } from './study/StudyPage.tsx'
import { SummariesPage } from './summaries/SummariesPage.tsx'

/** The screen for the current address. */
function Screen() {
  const route = useRoute()

  switch (route.name) {
    case 'documents':
      return <DocumentsPage />
    case 'chat':
      return <ChatPage documentId={route.documentId} />
    case 'summaries':
      return <SummariesPage documentId={route.documentId} />
    case 'compare':
      return <ComparePage documentIds={route.documentIds} />
    case 'study':
      return <StudyPage documentId={route.documentId} mode={route.mode} />
    case 'notFound':
      return <NotFoundPage />
  }
}

function App() {
  return (
    <AppShell>
      <Screen />
    </AppShell>
  )
}

export default App
