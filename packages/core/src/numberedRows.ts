/**
 * Katib core: PARTS WRITTEN AS NUMBERED ROWS (ADR 0258): a carousel's slides, a part to a row, and a
 * film's shots, a row of a table with a part to each column. Which parts are is the Format's own record
 * (`SectionSlot.rows`); each is a section like any other, so everything a section has, it has. A row's
 * number is its place among its own kind, worked out each time and kept nowhere, so moving one numbers
 * them all again.
 *
 * A TABLE'S ROW IS THE ORDER OF ITS PARTS, and nothing says it anywhere: a new row starts where a part
 * does not stand in a later column than the one before it. So a studio from before tables shows the same
 * parts one after another, and one that is missing leaves its place in the row empty.
 *
 * A part whose title is only the word for its kind ("Slide", «الشريحة», or none) has no title of its
 * own: the page draws its number in the title's place, and a list calls it "Slide 3" or "Shot 3, Said".
 */
import { listComma } from './listComma'
import type { PartApproval, Section, StudioDocument } from './document'
import { languageOfWords } from './passageLanguage'
import type { Format, SectionSlot } from './types'

export type RowSlot = SectionSlot & Required<Pick<SectionSlot, 'rows'>>
type Holder = (Pick<Format, 'structureTemplate'> & Partial<Pick<Format, 'drawnBy' | 'label' | 'part'>>) | null | undefined
type Role = Pick<Section, 'role'>

/** Every part a row is made of, by its role: one, or one to a column of a table. */
export const rowRoles = ({ role, rows: { across } }: RowSlot): readonly string[] => [role, ...(across?.roles ?? [])]

/** The slot whose rows a part is in, or undefined for any other. */
export const rowSlotOf = (format: Holder, { role }: Role): RowSlot | undefined =>
  format?.structureTemplate.find((slot): slot is RowSlot => slot.rows !== undefined && rowRoles(slot as RowSlot).includes(role!))

/** Is nobody asked to approve this part (`SectionSlot.unasked`)? */
export const isUnasked = (format: Holder, { role }: Role): boolean => format?.structureTemplate.some((slot) => slot.role === role && slot.unasked) === true

/** Is this title only the word for its kind, in one of the languages the Format has it in? */
export const isOnlyItsKind = (title: string, { label, labels }: Pick<SectionSlot, 'label' | 'labels'>): boolean =>
  ['', label, ...Object.values(labels ?? {})].some((word) => word.toLowerCase() === title.trim().toLowerCase())

/** The parts by what moves, goes and comes back as one: a table's row whole, and any other part by itself. */
export function unitsOf<S extends Role>(sections: readonly S[], format: Holder): S[][] {
  const units: S[][] = []
  let last = -1
  for (const section of sections) {
    const slot = rowSlotOf(format, section)
    const column = slot?.rows.across ? rowRoles(slot).indexOf(section.role!) : -1
    if (last >= 0 && column > last) units.at(-1)!.push(section)
    else units.push([section])
    last = column
  }
  return units
}

/** The parts as they were kept, each with its column again: a kept part has its title and no role. */
export const withRoles = <P extends { title?: string; role?: string }>(parts: readonly P[], format: Holder): (P & Role)[] =>
  parts.map((part) => ({ ...part, role: part.role ?? format?.structureTemplate.find((slot) => rowSlotOf(format, slot) && isOnlyItsKind(part.title ?? '-', slot))?.role }))

/** How much of a page is approved, of how much, as its lists count it: a table's row is one, and is
 *  approved when every part of it that says something is. */
export function approvedOf(parts: readonly PartApproval[], format: Holder): [approved: number, of: number] {
  const units = unitsOf(withRoles(parts, format).filter((part) => !isUnasked(format, part)), format).flatMap((unit) => (unit.every(({ yes }) => yes === null) ? [] : [unit.every(({ yes }) => yes !== false)]))
  return [units.filter(Boolean).length, units.length]
}

/** The unit a part is in, and the ones before it and after it. */
export function unitAt(sections: readonly Section[], format: Holder, id: string | null): { unit: Section[]; before: Section[] | undefined; after: Section[] | undefined } | null {
  const units = unitsOf(sections, format)
  const at = units.findIndex((unit) => unit.some((section) => section.id === id))
  return at < 0 ? null : { unit: units[at]!, before: units[at - 1], after: units[at + 1] }
}

/** The first of two units at the place of the second, each named by any part of it. */
export function moveUnit<D extends { sections: Section[] }>(doc: D, format: Holder, fromId: string, toId: string): D {
  const units = unitsOf(doc.sections, format)
  const [from, to] = [fromId, toId].map((id) => units.findIndex((unit) => unit.some((section) => section.id === id))) as [number, number]
  if (from < 0 || to < 0 || from === to) return doc
  units.splice(to, 0, ...units.splice(from, 1))
  return { ...doc, sections: units.flat() }
}

/** Where something put at a place goes, so that it stands in no row: at the start of the one there. */
export const outsideRows = (sections: readonly Section[], format: Holder, at: number): number =>
  unitsOf(sections, format).reduce((end, unit) => (end + unit.length <= at ? end + unit.length : end), 0)

/** Its row's place among the rows of its kind, from 1. */
const rowNumber = (sections: readonly Section[], { id }: Section, format: Holder, slot: RowSlot): number =>
  unitsOf(sections, format)
    .filter(([first]) => rowSlotOf(format, first!) === slot)
    .findIndex((row) => row.some((section) => section.id === id)) + 1

/** The word these rows go by in their document: what one of them is called, or the Format's own. */
export function rowWord(sections: readonly Section[], slot: RowSlot): string {
  const word = sections.find(({ role, title }) => role === slot.role && title.trim() && isOnlyItsKind(title, slot))?.title.trim()
  const { across } = slot.rows
  return across ? (across.oneIn?.[Object.keys(slot.labels ?? {}).find((language) => slot.labels![language] === word) ?? ''] ?? across.one) : (word ?? slot.label)
}

/** What one part is called: a joke, and in every other Format a section. */
export const partWord = (format: Holder): string => format?.part?.one ?? 'Section'

/** What a list calls a part: its title, or its kind and its number where it has none of its own. */
export function partTitle(section: Section, sections: readonly Section[], format: Holder): string {
  const slot = rowSlotOf(format, section)
  const title = section.title.trim()
  const own = format?.structureTemplate.find(({ role }) => role === section.role)
  // The words of a page that draws no heading over them are the page's own.
  if (title === '' && format?.drawnBy && sections[0]?.id === section.id) return format.label ?? ''
  // Parts of one kind are written straight down, with no name asked for (`Format.part`).
  if (title === '' && format?.part) return section.body.trim().split('\n', 1)[0]!.split(/\s+/, 8).join(' ')
  if (!slot || !isOnlyItsKind(title, own!)) return title
  const word = rowWord(sections, slot)
  const row = `${slot.rows.across ? word : title || word} ${rowNumber(sections, section, format, slot)}`
  return slot.rows.across ? `${row}${listComma(/\p{Script=Arabic}/u.test(word) ? 'ar' : 'en')}${title || own!.label}` : row
}

/** What a list of the page shows, a row of a table by its number and every other part by itself. */
export const partsListed = (sections: readonly Section[], format: Holder): Section[] =>
  unitsOf(sections, format).map((unit) => ({ ...unit[0]!, title: unitTitle(unit[0]!, sections, format), body: unit.map(({ body }) => body).filter(Boolean).join('\n') }))

/** What a list calls what moves and goes with a part: a table's row by its number, or the part. */
export function unitTitle(section: Section, sections: readonly Section[], format: Holder): string {
  const slot = rowSlotOf(format, section)
  return slot?.rows.across ? `${rowWord(sections, slot)} ${rowNumber(sections, section, format, slot)}` : partTitle(section, sections, format)
}

/** A row where it is shown by itself: its kind and number, and its own title or the words it opens with. */
export function rowAs(section: Section, sections: readonly Section[], format: Holder): { name: string; words: string } | null {
  const slot = rowSlotOf(format, section)
  return slot
    ? { name: `${slot.rows.across?.one ?? slot.label} ${rowNumber(sections, section, format, slot)}`, words: slot.rows.across || !isOnlyItsKind(section.title, slot) ? section.title.trim() : section.body.trim().split('\n', 1)[0]! }
    : null
}

/** "7 slides", or nothing for a document with no rows. */
export function rowsCounted({ sections }: Pick<StudioDocument, 'sections'>, format: Holder): string {
  const slot = format?.structureTemplate.find((one): one is RowSlot => one.rows !== undefined)
  const count = slot ? unitsOf(sections, format).filter(([first]) => rowSlotOf(format, first!) === slot).length : 0
  return count > 0 ? `${count} ${slot!.rows.count[count === 1 ? 0 : 1]}` : ''
}

/** "Instagram, from 14 March": which of two bios a file has, in the language they are written in. */
function dated({ title, body, from }: Section): string {
  const at = new Date(`${from}T00:00:00Z`)
  if (Number.isNaN(at.getTime())) return title
  const arabic = languageOfWords(body) === 'ar'
  return `${title}${arabic ? '، من' : ', from'} ${at.toLocaleDateString(arabic ? 'ar' : 'en-GB', { day: 'numeric', month: 'long', calendar: 'gregory', numberingSystem: 'latn', timeZone: 'UTC' })}`
}

/** The document as a file names its parts: each row with no title of its own by its number, and a bio by
 *  the day it is used from. */
export function withRowsNamed(doc: StudioDocument, format: Holder): StudioDocument {
  if (!format?.structureTemplate.some(({ rows }) => rows) && !doc.sections.some(({ from }) => from)) return doc
  return { ...doc, sections: doc.sections.map((section) => (section.from ? { ...section, title: dated(section) } : rowSlotOf(format, section) ? { ...section, title: partTitle(section, doc.sections, format) } : section)) }
}
