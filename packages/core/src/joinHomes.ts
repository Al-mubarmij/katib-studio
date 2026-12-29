/** Two Notebooks of one person made one (ADR 0262): fetched where a project is moved to the account, never at the start. */
import type { MaterialItem } from './document'
import type { Project, ProjectFact } from './project'

/**
 * Two of a person's default projects, met on their account: `there` as it stands, with the words, sources
 * and settings only `here` has added to it. Where both say something else, `there` was first.
 */
export function joinHomes(there: Project, here: Project): Project {
  const gone = new Set(there.deletedMaterials?.map(({ id }) => id))
  const added = <T>(has: readonly T[], more: readonly T[]): readonly T[] => {
    const idOf = (one: T) => (one as { id?: string } | null)?.id ?? JSON.stringify(one)
    const known = new Set(has.map(idOf))
    const news = more.filter((one) => !known.has(idOf(one)))
    return news.length > 0 ? [...has, ...news] : has
  }
  const metadata: Record<string, unknown> = { ...here.metadata, ...there.metadata }
  for (const [key, mine] of Object.entries(here.metadata ?? {})) {
    const theirs = there.metadata?.[key as ProjectFact]
    if (Array.isArray(mine) && Array.isArray(theirs)) metadata[key] = added(theirs, mine)
  }
  const sharedMaterials = added(there.sharedMaterials, here.sharedMaterials.filter(({ id }) => !gone.has(id))) as MaterialItem[]
  const same = sharedMaterials === there.sharedMaterials && Object.entries(metadata).every(([key, value]) => value === there.metadata?.[key as ProjectFact])
  return same ? there : { ...there, sharedMaterials, metadata }
}
