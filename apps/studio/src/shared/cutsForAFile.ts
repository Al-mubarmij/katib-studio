import type { Section } from '@katib/core'
import { cutsOffThePage } from './cutsOffThePage'

interface ACut {
  id: string
  docId: string
  section: Section
  title: string
  preview: string
  cutAt: string
  atIndex?: number
}

/** The Cuts of a document as a project file takes them, where a section is in
 *  one place. A section removed, put back by Dismiss and removed again is in Cuts twice: the last
 *  removal is that section with all it carried. An earlier one with the same words is the same thing;
 *  one with other words keeps them, as a section of its own. Newest first, as Cuts are kept. */
export function cutsForAFile<C extends ACut>(document: { sections: readonly { id: string }[] }, cuts: readonly C[]): C[] {
  const seen = new Set<string>()
  return cutsOffThePage(document, cuts).flatMap((cut) => {
    const { id, docId, section, title, preview, cutAt, atIndex } = cut
    const words = `${section.id}\n${section.title}\n${section.body}`
    if (seen.has(words)) return []
    const last = !seen.has(section.id)
    seen.add(section.id).add(words)
    if (last) return [cut]
    const { role, title: heading, body } = section
    return [{ id, docId, section: { id: `${id}-words`, role, title: heading, body }, title, preview, cutAt, atIndex } as C]
  })
}
