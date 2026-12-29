/**
 * THE DOOR FOR WHAT IS SAID, of a page or of a fact: the answers a link brings and a question changed in
 * Catch up go through it by the id alone, since a fact is read as a page is (`pageOfFact`).
 */
import type { StudioDocument } from '@katib/core'
import { changeFact, factsOf, pageOfFact, withCommentsOf } from '@katib/core/projectFacts'
import type { useStudio } from '@/features/session/StudioProvider'

type Studio = ReturnType<typeof useStudio>

export async function changePageOrFact(studio: Pick<Studio, 'activeProject' | 'changeProject' | 'changeDocument'>, id: string, change: (doc: StudioDocument) => StudioDocument): Promise<boolean> {
  if (!factsOf(studio.activeProject).some((fact) => fact.id === id)) return studio.changeDocument(id, change)
  studio.changeProject((project) => changeFact(project, id, (fact) => withCommentsOf(fact, change(pageOfFact(fact)))))
  return true
}
