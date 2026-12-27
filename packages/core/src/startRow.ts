/**
 * Katib core: RETURN ON AN EMPTY LINE STARTS THE NEXT ROW (ADR 0258; ADR 0166 §8): the part divides at
 * that line, and the empty line goes, since it was the writer's way to say it. Everything a division
 * places (`sectionSplit.ts`) is placed as it always is: what is held of the whole row, its meaning and
 * its notes among it, stays with the first.
 *
 * Fetched with a page that has rows, never at the start (ADR 0129). Pure.
 */
import { updateSection, type StudioDocument } from './document'
import { splitSectionAt, type SectionSplitStamp } from './sectionSplit'

const BLANK_LINE = '\n\n'

/** `at` is on the empty line, and `title` is what the new row is called. The same document comes back
 *  where nothing can be divided. */
export function startRowAt(doc: StudioDocument, sectionId: string, at: number, { title, ...stamp }: SectionSplitStamp & { title: string }): StudioDocument {
  const divided = splitSectionAt(doc, sectionId, at, stamp)
  if (divided === doc) return doc
  const index = divided.sections.findIndex(({ id }) => id === sectionId)
  const [first, second] = divided.sections.slice(index, index + 2) as [StudioDocument['sections'][number], StudioDocument['sections'][number]]
  const kept = first.body.endsWith(BLANK_LINE) ? updateSection(divided, first.id, { body: first.body.slice(0, -BLANK_LINE.length) }) : divided
  return updateSection(kept, second.id, { title, ...(second.body.startsWith(BLANK_LINE) && { body: second.body.slice(BLANK_LINE.length) }) })
}
