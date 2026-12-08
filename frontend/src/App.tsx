import { AppShell } from './components/AppShell.tsx'
import { ChatPage } from './chat/ChatPage.tsx'
import { DocumentsPage } from './documents/DocumentsPage.tsx'
import { NotFoundPage } from './NotFoundPage.tsx'
import { useRoute } from './router/useRoute.ts'

/** The screen for the current address. */
function Screen() {
  const route = useRoute()

  switch (route.name) {
    case 'documents':
      return <DocumentsPage />
    case 'chat':
      return <ChatPage documentId={route.documentId} />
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
