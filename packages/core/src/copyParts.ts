/**
 * Katib core: SOME PARTS OF A PAGE, COPIED INTO ANOTHER. An episode starts with its template's
 * (`episodeBirth.ts`), and what was cut from one page goes into the one that is open (ADR 0259 point 2).
 *
 * Pure, and fetched with what asks for it.
 */
import { insertSectionAt, type Section, type StudioDocument } from './document'
import { withoutAlso } from './inTwoLanguages'
import { outsideRows } from './numberedRows'
import type { Format } from './types'

/** What is about the words of a part, and goes with them. */
export type Carried = Pick<StudioDocument, 'passageLinks' | 'links' | 'heldBeats' | 'breathMarks'>

/** Some parts of a document copied under new ids, with what is about their words. The materials they are
 *  linked to are the project's, and stay the ones named (ADR 0259 point 2). */
export function copyParts(doc: Carried, parts: readonly Section[], mintId: () => string): Carried & { sections: Section[] } {
  // A Short's mark and a kept read are the document's own; the rest of a part is its words.
  const sections = parts.map(({ reel: _reel, read: _read, ...section }) => ({ ...withoutAlso(structuredClone(section)), id: mintId() }))
  const moved = new Map(parts.map(({ id }, at) => [id, sections[at]!.id]))
  const mine = <T extends { sectionId: string }>(rows: readonly T[] | undefined): T[] =>
    (rows ?? []).flatMap((row) => (moved.has(row.sectionId) ? [{ ...structuredClone(row), id: mintId(), sectionId: moved.get(row.sectionId)! }] : []))
  const passageLinks = (doc.passageLinks ?? []).flatMap((link) =>
    mine([link.manuscript]).map((manuscript) => ({
      ...structuredClone(link),
      id: mintId(),
      material: { ...link.material, id: mintId() },
      manuscript,
    })),
  )
  return { sections, passageLinks, links: mine(doc.links), heldBeats: mine(doc.heldBeats), breathMarks: mine(doc.breathMarks) }
}

/**
 * The parts put into a page, together, after its part `after` or at its end, and the id of the first. A job
 * this page's Format does not have, or has already as often as it may, stays behind with the page it was on.
 */
export function withParts(page: StudioDocument, from: Carried, parts: readonly Section[], format: Pick<Format, 'structureTemplate'>, after: string | undefined, mintId: () => string): { page: StudioDocument; id: string } {
  const { sections, ...about } = copyParts(from, parts, mintId)
  let next = page
  const last = page.sections.findIndex(({ id }) => id === after)
  let at = outsideRows(page.sections, format, last === -1 ? page.sections.length : last + 1)
  for (const { role, ...section } of sections) {
    const slot = format.structureTemplate.find((one) => one.role === role)
    const room = slot && (slot.max === undefined || next.sections.filter((one) => one.role === role).length < slot.max)
    next = insertSectionAt(next, room ? { ...section, role } : section, at++)
  }
  for (const key of Object.keys(about) as (keyof Carried)[]) if (about[key]?.length) next = { ...next, [key]: [...(next[key] ?? []), ...about[key]] }
  return { page: next, id: sections[0]!.id }
}
