/** The project's pages by name, in its order: what a question can hold up. */
import { useMemo } from 'react'
import { projectIdOf } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'

export function useProjectDocuments(): { id: string; title: string }[] {
  const { activeProject, documents } = useStudio()
  return useMemo(() => {
    const own = documents.filter((doc) => projectIdOf(doc) === activeProject?.id)
    const place = ({ id }: { id: string }) => (activeProject?.documentIds?.indexOf(id) ?? -1) >>> 0
    return own.sort((a, b) => place(a) - place(b)).map(({ id, title }) => ({ id, title: title.trim() || 'Untitled' }))
  }, [activeProject, documents])
}
