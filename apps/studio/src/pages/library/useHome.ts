/**
 * THE NOTEBOOK AS THE LIBRARY SHOWS IT (ADR 0262): first, above the projects, and never one of them.
 * What it holds is read from its notes where they are here, and from this device's copy of the account's
 * where it is not open; the notes deleted from it on the account are in the Trash with everything else.
 */
import { useMemo } from 'react'
import { chromeCount, HOME_TYPE_ID, isHomeProject, projectIdOf } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import type { CopyHere } from './useCopiesHere'
import type { TrashEntry } from './TrashCard'

export const isHomeListing = (listing: { type?: string | null }): boolean => listing.type === HOME_TYPE_ID

export interface Home {
  /** "14 notes", "14 notes · 212 published", or null while it holds none. */
  facts: string | null
  deleted: readonly TrashEntry[]
}

export function useHome(listings: readonly { id: string; type?: string | null }[] | null, copiesHere: ReadonlyMap<string, CopyHere>): Home {
  const { documents, projects, deletedDocumentsOf } = useStudio()
  const [count, out] = useMemo(() => {
    const others = new Set(projects.filter((project) => !isHomeProject(project)).map(({ id }) => id))
    const here = documents.filter((document) => !others.has(projectIdOf(document)))
    const open = projects.some((project) => isHomeProject(project) && project.sharedId !== undefined)
    const copy = open ? undefined : copiesHere.get(listings?.find(isHomeListing)?.id ?? '')
    const published = here.filter(({ publishedAt }) => publishedAt !== undefined).length + (copy?.contents?.publishedCount ?? 0)
    return [here.length + (copy?.contents?.documentCount ?? 0) - published, published]
  }, [documents, projects, listings, copiesHere])
  const deleted = useMemo((): TrashEntry[] => {
    const home = projects.find((project) => isHomeProject(project) && project.sharedId !== undefined)
    return home ? deletedDocumentsOf(home.id).map(({ id, title, deletedAt }) => ({ kind: 'document', id, title, deletedAt, onAccount: true })) : []
    // The documents, because one deleted has left them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projects, documents, deletedDocumentsOf])
  const facts = [...(count > 0 ? [count === 1 ? '1 note' : `${chromeCount(count)} notes`] : []), ...(out > 0 ? [`${chromeCount(out)} published`] : [])]
  return { facts: facts.join(' · ') || null, deleted }
}
