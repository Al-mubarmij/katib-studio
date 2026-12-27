/**
 * Katib core: THE ROWS OF A TABLE ON THE PAGE (ADR 0258), a film's shots and a day's stories: when each
 * starts, how long it is, and the acts on a row whole. What a row is made of is `numberedRows.ts`'s.
 *
 * A ROW'S TIME is typed for it, and kept on the part of it that is said, as every planned length is
 * (`plannedLength.ts`). One with none typed counts for the time its said words take, and says ≈; one with
 * nothing said has no length, and nothing after it can say when it starts.
 *
 * AN ACT MAKES A ROW WHOLE. A row added or divided has a part in every column, so no part stands in
 * another row's place, and the parts of one move, go and come back together.
 *
 * Fetched with a page that has a table, never at the start (ADR 0129). Pure.
 */
import type { Section, StudioDocument } from './document'
import { isOnlyItsKind, rowRoles, rowsCounted, rowSlotOf, unitAt, unitsOf, unitTitle, type RowSlot } from './numberedRows'
import { foldDigitsToWestern } from './numerals'
import { formatLength, MAX_PLANNED_SECONDS, partLength, readLength, saidOf, setPlannedSeconds } from './plannedLength'
import { speakerName } from './speakers'
import type { Format, SectionSlot } from './types'

export type TableSlot = RowSlot & { rows: { across: NonNullable<RowSlot['rows']['across']> } }

/** Whose ids the new parts get, and the language the page's parts are named in, for one with none yet. */
export interface RowStamp {
  mintId: () => string
  language?: string | null
}

/** The table a Format's pages have, or undefined. */
export const tableOf = (format: Pick<Format, 'structureTemplate'> | null | undefined): TableSlot | undefined =>
  format?.structureTemplate.find((slot): slot is TableSlot => slot.rows?.across !== undefined)

/** The table's columns, in order. */
export const columnsOf = (format: Pick<Format, 'structureTemplate'>, table: TableSlot): SectionSlot[] =>
  rowRoles(table).map((role) => format.structureTemplate.find((slot) => slot.role === role)!)

/** The part of a row whose words are said, by its role. */
const saidRole = (format: Pick<Format, 'structureTemplate'>, table: TableSlot): string | undefined =>
  columnsOf(format, table).find(({ said }) => said !== undefined && said !== 'never')?.role

/* ---- the rows and their times ---------------------------------------------------------- */

export interface TableRow {
  /** Its parts, one to a column, undefined where one is missing. */
  cells: (Section | undefined)[]
  /** The seconds typed for it. */
  planned?: number
  /** How long its said words take. */
  words: number
  /** What it counts for, or null where nothing says. */
  seconds: number | null
  /** When it starts, or null after a row with no length. */
  start: number | null
  /** The start rests on a time that is an estimate. */
  about: boolean
}

export function tableRows(doc: Pick<StudioDocument, 'sections'>, format: Format, wpm: number): TableRow[] {
  const table = tableOf(format)
  if (!table) return []
  const roles = rowRoles(table)
  const said = saidRole(format, table)
  let start: number | null = 0
  let about = false
  return unitsOf(doc.sections, format)
    .filter(([first]) => rowSlotOf(format, first!) === table)
    .map((parts) => {
      const cells = roles.map((role) => parts.find((part) => part.role === role))
      const spoken = parts.find(({ role }) => role === said)
      const length = spoken && partLength(spoken, format, wpm)
      const words = length?.words ?? 0
      // Whole seconds, as they are shown, so that the starts are what the rows above them add up to.
      const seconds = length?.planned ?? (words > 0 ? Math.max(1, Math.round(words)) : null)
      const row: TableRow = { cells, words, seconds, start, about, ...(length?.planned === undefined ? {} : { planned: length.planned }) }
      start = start === null || seconds === null ? null : start + seconds
      about ||= length?.planned === undefined
      return row
    })
}

export interface TableLength {
  /** Every row's time added up. */
  seconds: number
  about: boolean
  /** How many rows nothing gives a length. */
  open: number
  /** How long the said words take. */
  words: number
}

export const tableLength = (rows: readonly TableRow[]): TableLength => ({
  seconds: rows.reduce((sum, { seconds }) => sum + (seconds ?? 0), 0),
  about: rows.some(({ planned, seconds }) => planned === undefined && seconds !== null),
  open: rows.filter(({ seconds }) => seconds === null).length,
  words: rows.reduce((sum, { words }) => sum + words, 0),
})

/** "0:22", "≈ 0:22", "0:18, 1 with no length", or nothing where no row has one. */
export const lengthSaid = ({ seconds, about, open }: TableLength): string =>
  seconds === 0 ? '' : `${about ? '≈ ' : ''}${formatLength(seconds)}${open > 0 ? `, ${open} with no length` : ''}`

/** What the page is long, as the status bar says it: "5 shots · 0:22". Null for a page with no table. */
export function tableReadout(doc: StudioDocument, format: Format, wpm: number): string | null {
  const table = tableOf(format)
  if (!table) return null
  return [rowsCounted(doc, format), table.rows.across.times ? lengthSaid(tableLength(tableRows(doc, format, wpm))) : ''].filter(Boolean).join(' · ')
}

/** Seconds as they are typed for a row: 6, or a time, 0:06. Null where it cannot be read as one. */
export function readSeconds(typed: string): number | null {
  const text = foldDigitsToWestern(typed).trim()
  if (!/^\d+(\.\d+)?$/.test(text)) return readLength(text)
  const seconds = Math.round(Number(text))
  return seconds <= MAX_PLANNED_SECONDS ? seconds : null
}

/** The page as it is said: the parts somebody says, each by its row's name. A page with no table is
 *  itself. */
export function asSaid<D extends Pick<StudioDocument, 'sections'>>(doc: D, format: Format | null | undefined): D {
  if (!tableOf(format)) return doc
  return { ...doc, sections: doc.sections.flatMap((section) => (saidOf(section, format) !== null && section.body.trim() ? [{ ...section, title: unitTitle(section, doc.sections, format) }] : [])) }
}

/* ---- the acts on a row ----------------------------------------------------------------- */

/** What a part of each role is titled on this page: as the ones it has are, or in its language. */
function titlesOn(doc: StudioDocument, format: Format, language: string | null | undefined): (slot: SectionSlot) => string {
  const table = tableOf(format)!
  const named = columnsOf(format, table).flatMap((slot) => {
    const title = doc.sections.find(({ role, title: own }) => role === slot.role && own.trim() && isOnlyItsKind(own, slot))?.title.trim()
    return title === undefined ? [] : [Object.keys(slot.labels ?? {}).find((code) => slot.labels![code] === title) ?? '']
  })
  const code = named[0] ?? language ?? ''
  return ({ label, labels }) => labels?.[code] ?? label
}

function blankRow(doc: StudioDocument, format: Format, { mintId, language }: RowStamp): Section[] {
  const titled = titlesOn(doc, format, language)
  return columnsOf(format, tableOf(format)!).map((slot) => ({ id: mintId(), role: slot.role, title: titled(slot), body: '' }))
}

/** The document with one run of its parts in the place of another. */
const withParts = (doc: StudioDocument, was: readonly Section[], now: readonly Section[]): StudioDocument => {
  const out = new Set(was)
  const at = doc.sections.indexOf(was[0]!)
  return { ...doc, sections: doc.sections.flatMap((section, index) => [...(index === at ? now : []), ...(out.has(section) ? [] : [section])]) }
}

/** An empty row after the one a part is in, or after the part, or, with no part given, after the last. */
export function addRow(doc: StudioDocument, format: Format, afterId: string | null | undefined, stamp: RowStamp): StudioDocument {
  const table = tableOf(format)
  if (!table) return doc
  const last = doc.sections.findLastIndex((section) => rowSlotOf(format, section) === table)
  const unit = unitAt(doc.sections, format, afterId ?? null)?.unit
  const at = unit ? doc.sections.indexOf(unit.at(-1)!) : last
  return { ...doc, sections: [...doc.sections.slice(0, at + 1), ...blankRow(doc, format, stamp), ...doc.sections.slice(at + 1)] }
}

/** The row a part is in, with a part in every column. */
export function wholeRow(doc: StudioDocument, format: Format, id: string, stamp: RowStamp): StudioDocument {
  const table = tableOf(format)
  const row = unitAt(doc.sections, format, id)?.unit
  if (!table || !row || rowSlotOf(format, row[0]!) !== table || row.length === rowRoles(table).length) return doc
  return withParts(doc, row, blankRow(doc, format, stamp).map((blank) => row.find(({ role }) => role === blank.role) ?? blank))
}

/** A row copied from a table: its cells by their roles, its seconds and who says it. */
export interface RowPut {
  cells: readonly (Pick<Section, 'body' | 'marks' | 'paragraphDirections'> & { role: string })[]
  seconds?: number
  speaker?: string
}

/** Copied rows after the one a part is in, or in its place where it is empty. The words of a column this
 *  table has not go in its last. */
export function rowsPut(doc: StudioDocument, format: Format, afterId: string, rows: readonly RowPut[], stamp: RowStamp): StudioDocument {
  const table = tableOf(format)
  const here = unitAt(doc.sections, format, afterId)?.unit
  if (!table || !here || rowSlotOf(format, here[0]!) !== table || rows.length === 0) return doc
  const roles = rowRoles(table)
  const said = saidRole(format, table)
  const put = rows.flatMap(({ cells, seconds, speaker }) => {
    const extra = cells.filter(({ role, body }) => !roles.includes(role) && body.trim())
    return blankRow(doc, format, stamp).map((blank, column, row): Section => {
      const { body = '', marks, paragraphDirections } = cells.find(({ role }) => role === blank.role) ?? {}
      const held = { ...blank, body, ...(marks?.length && { marks }), ...(paragraphDirections?.length && { paragraphDirections }) }
      if (column === row.length - 1 && extra.length > 0) held.body = [body, ...extra.map((cell) => cell.body)].filter(Boolean).join('\n\n')
      if (blank.role !== said) return held
      const name = speakerName(speaker ?? '')
      return { ...held, ...(seconds !== undefined && seconds >= 0 && seconds <= MAX_PLANNED_SECONDS && { plannedSeconds: seconds }), ...(name && { speaker: name }) }
    })
  })
  const empty = here.every((part) => !part.body.trim() && part.plannedSeconds === undefined && !saidBy(part))
  return withParts(doc, here, [...(empty ? [] : here), ...put])
}

/** A division of one part (`sectionSplit.ts`), made a division of its row: what stood after the place is
 *  the new row's, in the same column, and everything else stays. `between` puts an empty row between. */
export function rowsDivided(divided: StudioDocument, format: Format, partId: string, newId: string, stamp: RowStamp & { between?: boolean }): StudioDocument {
  const [first, second] = [unitAt(divided.sections, format, partId)?.unit, unitAt(divided.sections, format, newId)?.unit]
  if (!tableOf(format) || !first || !second || first === second) return divided
  const [begun, ...rest] = second as [Section, ...Section[]]
  // Whoever says the words says both halves of them.
  const speaker = saidBy(first.find((part) => part.id === partId)!)
  // The empty row is made first, for its ids are given first.
  const between = stamp.between ? blankRow(divided, format, stamp) : []
  const row = blankRow(divided, format, stamp).map((blank) => (blank.role === begun.role ? { ...begun, title: blank.title, ...(speaker && { speaker }) } : blank))
  return withParts(divided, [...first, ...second], [...first, ...rest, ...between, ...row])
}

/** Two rows made one, column by column. `join` puts a part together with the one right after it. */
export function rowsJoined(doc: StudioDocument, format: Format, id: string, join: (doc: StudioDocument, partId: string) => StudioDocument): StudioDocument {
  const at = unitAt(doc.sections, format, id)
  const table = tableOf(format)
  if (!table || !at?.after || rowSlotOf(format, at.unit[0]!) !== table || rowSlotOf(format, at.after[0]!) !== table) return doc
  const pairs = rowRoles(table).map((role) => [at.unit, at.after!].flatMap((row) => row.filter((part) => part.role === role)))
  let next = withParts(doc, [...at.unit, ...at.after], pairs.flat())
  for (const [first, second] of pairs) {
    if (!first || !second) continue
    next = join(next, first.id)
    if (!saidBy(first) && saidBy(second)) next = { ...next, sections: next.sections.map((part) => (part.id === first.id ? { ...part, speaker: saidBy(second) } : part)) }
  }
  return next
}

/** The said part of a row, made where the row has none. */
function withSaid(doc: StudioDocument, format: Format, id: string, stamp: RowStamp, change: (doc: StudioDocument, saidId: string) => StudioDocument): StudioDocument {
  const table = tableOf(format)
  const role = table && saidRole(format, table)
  if (!role) return doc
  const whole = wholeRow(doc, format, id, stamp)
  const said = unitAt(whole.sections, format, id)?.unit.find((part) => part.role === role)
  if (!said) return doc
  const next = change(whole, said.id)
  return next === whole ? doc : next
}

/** The seconds of a row, or null to take them off. */
export const setRowSeconds = (doc: StudioDocument, format: Format, id: string, seconds: number | null, stamp: RowStamp): StudioDocument =>
  withSaid(doc, format, id, stamp, (whole, saidId) => setPlannedSeconds(whole, saidId, seconds))

/* ---- who says it (`speakers.ts`: a speaker is its name) --------------------------------- */

/** Who says these words, or an empty name. A damaged one is none. */
export const saidBy = ({ speaker }: Pick<Section, 'speaker'>): string => (typeof speaker === 'string' ? speakerName(speaker) : '')

/** Who says a row's words, or nobody with a blank name. */
export const setSaidBy = (doc: StudioDocument, format: Format, id: string, typed: string, stamp: RowStamp): StudioDocument => {
  const name = speakerName(typed)
  return withSaid(doc, format, id, stamp, (whole, saidId) => {
    const part = whole.sections.find((section) => section.id === saidId)!
    if (saidBy(part) === name) return whole
    const { speaker: _was, ...rest } = part
    return { ...whole, sections: whole.sections.map((section) => (section === part ? (name ? { ...rest, speaker: name } : rest) : section)) }
  })
}

/** One name for another, on every part that has it. */
export function renameSaidBy(doc: StudioDocument, from: string, typed: string): StudioDocument {
  const [was, name] = [speakerName(from), speakerName(typed)]
  if (!was || !name || was === name || !doc.sections.some((section) => saidBy(section) === was)) return doc
  return { ...doc, sections: doc.sections.map((section) => (saidBy(section) === was ? { ...section, speaker: name } : section)) }
}

/** The names a row is offered: the page's own in order, then the project's names and terms. */
export const sayersOffered = (doc: StudioDocument, terms: readonly { word: string }[]): string[] => [
  ...new Set([...doc.sections.map(saidBy), ...terms.map(({ word }) => speakerName(word))].filter(Boolean)),
]
