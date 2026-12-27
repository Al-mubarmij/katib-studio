/**
 * Katib core: PARTS WRITTEN AS NUMBERED ROWS (ADR 0258), a carousel's slides. Which parts are is the
 * Format's own record (`SectionSlot.rows`); a row is a section like any other, so everything a
 * section has, a row has. Its number is its place among its own kind, worked out each time and kept
 * nowhere, so moving one numbers them all again.
 *
 * A row whose title is only the word for its kind ("Slide", «الشريحة», or none) has no title of its
 * own: the page draws its number in the title's place, and a list calls it "Slide 3".
 */
import type { Section, StudioDocument } from './document'
import type { Format, SectionSlot } from './types'

export type RowSlot = SectionSlot & Required<Pick<SectionSlot, 'rows'>>
type Holder = Pick<Format, 'structureTemplate'> | null | undefined

/** The slot of a part that is a numbered row, or undefined for any other. */
export const rowSlotOf = (format: Holder, { role }: Pick<Section, 'role'>): RowSlot | undefined =>
  format?.structureTemplate.find((slot): slot is RowSlot => slot.rows !== undefined && slot.role === role)

/** Is this title only the word for its kind, in one of the languages the Format has it in? */
export const isOnlyItsKind = (title: string, { label, labels }: Pick<SectionSlot, 'label' | 'labels'>): boolean =>
  ['', label, ...Object.values(labels ?? {})].some((word) => word.toLowerCase() === title.trim().toLowerCase())

/** Its place among the rows of its kind, from 1. */
export const rowNumber = (sections: readonly Section[], { id, role }: Pick<Section, 'id' | 'role'>): number =>
  sections.filter((section) => section.role === role).findIndex((section) => section.id === id) + 1

/** The word these rows go by in their document: what one of them is called, or the Format's own. */
export const rowWord = (sections: readonly Section[], slot: RowSlot): string =>
  sections.find(({ role, title }) => role === slot.role && title.trim() && isOnlyItsKind(title, slot))?.title.trim() ?? slot.label

/** What a list calls a part: its title, or its kind and its number where it has none of its own. */
export function partTitle(section: Section, sections: readonly Section[], format: Holder): string {
  const slot = rowSlotOf(format, section)
  const title = section.title.trim()
  return slot && isOnlyItsKind(title, slot) ? `${title || rowWord(sections, slot)} ${rowNumber(sections, section)}` : title
}

/** A row where it is shown by itself: its kind and number, and its own title or the words it opens with. */
export function rowAs(section: Section, sections: readonly Section[], format: Holder): { name: string; words: string } | null {
  const slot = rowSlotOf(format, section)
  return slot ? { name: `${slot.label} ${rowNumber(sections, section)}`, words: isOnlyItsKind(section.title, slot) ? section.body.trim().split('\n', 1)[0]! : section.title.trim() } : null
}

/** "7 slides", or nothing for a document with no rows. */
export function rowsCounted({ sections }: Pick<StudioDocument, 'sections'>, format: Holder): string {
  const slot = format?.structureTemplate.find(({ rows }) => rows)
  const count = slot ? sections.filter(({ role }) => role === slot.role).length : 0
  return count > 0 ? `${count} ${slot!.rows!.count[count === 1 ? 0 : 1]}` : ''
}

/** The document as a file names its parts: each row with no title of its own by its number. */
export function withRowsNamed(doc: StudioDocument, format: Holder): StudioDocument {
  if (!format?.structureTemplate.some(({ rows }) => rows)) return doc
  return { ...doc, sections: doc.sections.map((section) => (rowSlotOf(format, section) ? { ...section, title: partTitle(section, doc.sections, format) } : section)) }
}
