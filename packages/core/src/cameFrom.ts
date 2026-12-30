/**
 * Katib core: THE PROJECT A PROJECT WAS COPIED FROM (ADR 0259 point 13), so that a page or a fact of the second
 * round says it is from the first and leads back to it. Written once, when the copy is made, and read only.
 *
 * On the project's `metadata`, so an older studio keeps it, a `.ktb` and a shared project carry it, and a page's
 * version put back does not take it away. A copy of the copy says the one it was made from. Pure.
 */
import type { Project } from './project'
import type { Fact } from './projectFacts'

export const CAME_FROM = 'cameFrom'
export interface CameFrom {
  /** The first project, and its id on the account where it was there. */
  id: string
  sharedId?: string
  /** Its name that day: what there is to say where it is gone. */
  title: string
  at: string
  /** Each page of this project that came, with the one it is a copy of. */
  pages: Readonly<Record<string, string>>
}

export function cameFromOf(project: Pick<Project, 'metadata'> | null | undefined): CameFrom | null {
  const held = project?.metadata?.[CAME_FROM] as Partial<CameFrom> | null | undefined
  return typeof held?.id === 'string' && typeof held.title === 'string' && typeof held.at === 'string' && typeof held.pages === 'object' && held.pages !== null ? (held as CameFrom) : null
}
export const pageCameFrom = (project: Pick<Project, 'metadata'> | null | undefined, page: string): string | null => {
  const was = cameFromOf(project)?.pages[page]
  return typeof was === 'string' ? was : null
}
/** A fact keeps its id in a copy, and one made here since is this project's own. */
export const factCameFrom = (project: Pick<Project, 'metadata'> | null | undefined, fact: Fact): boolean => fact.createdAt <= (cameFromOf(project)?.at ?? '')
