/**
 * THE PROJECT'S DELETED DOCUMENTS, READ LIVE (`DeletedDocumentsWindow.tsx`): read again whenever
 * where they are kept changes, while the window shows them. For the writer's own project that is
 * their Trash, told by the stores from this tab or another (`storeChanges.ts`); for a shared one,
 * the project's own documents, told by its door as they change here or arrive from the server
 * (`live.subscribe`). The window never shows a list read once, before the document deleted on
 * another device had arrived.
 */
import { useEffect, useMemo, useState } from 'react'
import { useStudioStorage, type DeletedDocument } from '@/shared/persistence/studioStorage'

const NONE: readonly DeletedDocument[] = []

export function useDeletedDocuments(projectId: string | null, read: (projectId: string) => DeletedDocument[]): readonly DeletedDocument[] {
  const { changes, live } = useStudioStorage()
  const [readAgain, setReadAgain] = useState(0)
  useEffect(() => {
    if (projectId === null) return
    const again = () => setReadAgain((count) => count + 1)
    const stopStores = changes.watch((change) => {
      if (change.store === 'trash' || change.store === 'documents') again()
    })
    const stopLive = live.subscribe((change) => {
      if (change.kind === 'documents' || change.kind === 'document' || change.kind === 'projects') again()
    })
    return () => {
      stopStores()
      stopLive()
    }
  }, [projectId, changes, live])
  return useMemo(
    () => (projectId === null ? NONE : read(projectId)),
    // `readAgain` is the stores' own change signal: the reader is the same, what it reads is not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projectId, read, readAgain],
  )
}
