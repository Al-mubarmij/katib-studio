import { EditorPage } from '@/pages/editor/EditorPage'
import { LibraryPage } from '@/pages/library/LibraryPage'
import { useStudio } from '@/features/session/StudioProvider'

/**
 * Root view switch. Non-modal (ADR 0003): this chooses which SCREEN is shown
 * (your library vs. an open document), it never gates a capability. Real routing
 * with URLs can come later; state-based switching keeps the walking skeleton boring.
 */
export function App() {
  const { view } = useStudio()
  return view === 'editor' ? <EditorPage /> : <LibraryPage />
}
