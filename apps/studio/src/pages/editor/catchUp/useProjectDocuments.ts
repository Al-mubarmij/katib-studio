/** The project's pages by name, in its order: what a question can hold up. */
import { useMemo } from 'react'
import { pageOrder, projectIdOf } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'

export function useProjectDocuments(): { id: string; title: string }[] {
  const { activeProject, documents } = useStudio()
  return useMemo(() => {
    const own = documents.filter((doc) => projectIdOf(doc) === activeProject?.id)
    const order = pageOrder(activeProject)
    const place = ({ id }: { id: string }) => order.indexOf(id) >>> 0
    return own.sort((a, b) => place(a) - place(b)).map(({ id, title }) => ({ id, title: title.trim() || 'Untitled' }))
  }, [activeProject, documents])
}
