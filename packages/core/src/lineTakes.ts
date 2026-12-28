/**
 * Katib core: OTHER TAKES OF A LINE (ADR 0262, SU-1). The writer selects words and keeps another
 * take of them; the page has the one that is told, and the others wait under it. A take of a whole
 * section is another thing and stays as it is (`takes.ts`, ADR 0140).
 *
 * What the writing does as it changes is in `pins.ts`, which every body goes through. This is what the
 * writer does: keep one, tell another, put a line back, delete a take.
 */
import { updateSection, type Section, type StudioDocument } from './document'
import { isLine, isPin, isTakeKey, pinAt, placePins, takenOut, toldBy, wordsOf, type KeptLine, type LineTake } from './pins'
import { marksOf, sliceTextMarks, type TextMark } from './textMarks'
import { reanchorDurableTextRange } from './textRange'

export interface TakeOfLine {
  id: string
  words: string
  told: boolean
}
export interface LineWithTakes {
  id: string
  sectionId: string
  start: number
  end: number
  /** False once its words were cut from the page. */
  onPage: boolean
  /** In the order they were kept, the told one among them. */
  takes: TakeOfLine[]
}

const linesOf = (section: Section): KeptLine[] =>
  Object.entries(section).flatMap(([key, pin]) => (key.startsWith('line:') && isPin(pin) && isLine(pin) ? [pin] : []))

const isTake = (value: unknown): value is LineTake => {
  const take = value as LineTake | null | undefined
  return typeof take?.of === 'string' && typeof take.words === 'string' && typeof take.at === 'string'
}
const takesOf = (section: Section, line: string): (LineTake & { id: string })[] =>
  Object.entries(section)
    .flatMap(([key, take]) => (isTakeKey(key) && isTake(take) && take.of === line ? [{ ...take, id: key.slice(5) }] : []))
    .sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : a.id < b.id ? -1 : 1))

/**
 * A section whose lines are where their words are. Two studios may have changed the words and the line
 * apart: a line is looked for by its words, and then by what stood round it, and the take whose words
 * are there is the one that is told. Two lines on the same words are one, made by two people at once.
 */
export function linesStanding(section: Section): Section {
  const standing = placePins(section, (pin) => {
    if (!isLine(pin) || pin.state !== 'attached' || section.body.slice(pin.start, pin.end) === pin.quote) return pin
    const found = pin.quote ? reanchorDurableTextRange(pin, section.body) : pin
    if (pin.quote && found.state === 'attached') return { ...pin, ...found }
    const { prefix, suffix } = pin
    const start = prefix ? section.body.indexOf(prefix) + prefix.length : 0
    if (prefix && start < prefix.length) return { ...pin, state: 'detached' }
    const end = suffix ? section.body.indexOf(suffix, start) : section.body.length
    if (end < start) return { ...pin, state: 'detached' }
    const told = toldBy(section, pin, section.body.slice(start, end))
    return pinAt({ ...pin, told }, section.body, start, end) ?? { ...pin, state: 'detached' }
  })
  const at = new Map<string, KeptLine>()
  let next = standing as unknown as Record<string, unknown>
  for (const line of linesOf(standing).sort((a, b) => (a.id < b.id ? -1 : 1))) {
    if (line.state !== 'attached') continue
    const place = `${line.start}:${line.end}`
    const first = at.get(place)
    if (!first) at.set(place, line)
    else {
      next = { ...next }
      delete next[`line:${line.id}`]
      for (const { id, ...take } of takesOf(standing, line.id)) next[`take:${id}`] = { ...take, of: first.id }
    }
  }
  return next as unknown as Section
}

/** A section's lines that have more than one take, as they stand on the page, and after them the ones
 *  whose words are off it. */
export function linesIn(section: Section): LineWithTakes[] {
  if (!Object.keys(section).some(isTakeKey)) return []
  const standing = linesStanding(section)
  return linesOf(standing)
    .map((line) => {
      const told = line.state === 'attached' ? line.quote || takenOut(standing, line) : wordsOf(line)
      const seen = new Set<string>()
      const takes = takesOf(standing, line.id).flatMap((take) => {
        if (take.id === line.told) return [{ id: take.id, words: told, told: true }]
        if (seen.has(take.words)) return []
        seen.add(take.words)
        return [{ id: take.id, words: take.words, told: false }]
      })
      return { id: line.id, sectionId: section.id, start: line.start, end: line.end, onPage: line.state === 'attached', takes }
    })
    .filter(({ takes }) => takes.length > 1)
    .sort((a, b) => Number(b.onPage) - Number(a.onPage) || a.start - b.start || a.end - b.end)
}

const sectionOf = (doc: StudioDocument, id: string) => doc.sections.find((section) => section.id === id)
const withSection = (doc: StudioDocument, next: Section): StudioDocument => ({
  ...doc,
  sections: doc.sections.map((section) => (section.id === next.id ? next : section)),
})
const lineIn = (section: Section, id: string) => linesOf(section).find((line) => line.id === id)
const set = (section: Section, own: Record<string, unknown>): Section => {
  const next: Record<string, unknown> = { ...section, ...own }
  for (const [key, value] of Object.entries(own)) if (value === undefined) delete next[key]
  return next as unknown as Section
}

/** The words of a selection without the spaces at its ends. */
function trimmed(body: string, start: number, end: number): [number, number] {
  while (start < end && /\s/.test(body[start]!)) start += 1
  while (end > start && /\s/.test(body[end - 1]!)) end -= 1
  return [start, end]
}

/** The line a selection is of, or null for a new one; undefined where no take can be kept of it. */
function lineOfSelection(section: Section, start: number, end: number): KeptLine | null | undefined {
  if (start >= end) return undefined
  const several = new Set(linesIn(section).map(({ id }) => id))
  const standing = linesOf(section).filter((line) => line.state === 'attached' && line.start < end && line.end > start)
  const touched = standing.filter((line) => several.has(line.id))
  // A line within another is reached through the narrowest that holds the whole selection.
  const holding = touched.filter((line) => line.start <= start && line.end >= end).sort((a, b) => a.end - a.start - (b.end - b.start))
  if (holding[0]) return holding[0]
  // One with a single take left is ordinary words, and begins again where the same are selected.
  return touched.length > 1 ? undefined : (touched[0] ?? standing.find((line) => line.start === start && line.end === end) ?? null)
}

export const canKeepTake = (doc: StudioDocument, sectionId: string, start: number, end: number): boolean => {
  const section = sectionOf(doc, sectionId)
  return !!section && lineOfSelection(linesStanding(section), ...trimmed(section.body, start, end)) !== undefined
}

/** The told take with the page's words written back into it, or gone where it is a copy of another or
 *  has no words left. */
function leaving(section: Section, line: KeptLine): Record<string, unknown> {
  const takes = takesOf(section, line.id)
  const told = takes.find(({ id }) => id === line.told)
  const others = takes.filter(({ id }) => id !== line.told)
  const out = takenOut(section, line)
  if (out && !others.some(({ words }) => words === out)) return {}
  if (told && line.quote.trim() && !others.some(({ words }) => words === line.quote)) {
    const { id, marks: _were, ...take } = told
    const marks = sliceTextMarks(marksOf(section), line.start, line.end)
    return { [`take:${id}`]: { ...take, words: line.quote, ...(marks.length && { marks }) } }
  }
  return told ? { [`take:${told.id}`]: undefined } : {}
}

export interface TakeStamp {
  /** Called for a new line and for each take made. */
  mintId: () => string
  /** ISO time now. */
  at: string
}

/**
 * Another take of the words selected: they become the line's first take, and the page has the new one,
 * which begins as they are and is told. Within a line that has takes already it is one more of those,
 * and a selection over it and more makes the line that long in every take.
 */
export function keepTake(doc: StudioDocument, sectionId: string, from: number, to: number, { mintId, at }: TakeStamp): { doc: StudioDocument; line: string; start: number; end: number } | null {
  const found = sectionOf(doc, sectionId)
  if (!found) return null
  let section = linesStanding(found)
  const [start, end] = trimmed(section.body, from, to)
  const line = lineOfSelection(section, start, end)
  if (line === undefined) return null
  const words = section.body.slice(start, end)
  const id = line?.id ?? mintId()
  let place = [start, end] as const
  if (line === null) {
    const marks = sliceTextMarks(marksOf(section), start, end)
    const first = mintId()
    section = set(section, { [`take:${first}`]: { of: id, words, ...(marks.length && { marks }), at } })
    section = set(section, { [`line:${id}`]: pinAt({ id, told: first } as KeptLine, section.body, start, end) })
  } else {
    place = [Math.min(start, line.start), Math.max(end, line.end)]
    const [before, after] = [section.body.slice(place[0], line.start), section.body.slice(line.end, place[1])]
    if (before || after) {
      const grown: Record<string, unknown> = {}
      const all = marksOf(section)
      for (const { id: take, marks, ...rest } of takesOf(section, id)) {
        const shifted: TextMark[] = [
          ...sliceTextMarks(all, place[0], line.start),
          ...(marks ?? []).map((mark) => ({ ...mark, start: mark.start + before.length, end: mark.end + before.length })),
          ...sliceTextMarks(all, line.end, place[1]).map((mark) => ({ ...mark, start: mark.start + before.length + rest.words.length, end: mark.end + before.length + rest.words.length })),
        ]
        grown[`take:${take}`] = { ...rest, words: before + rest.words + after, ...(shifted.length && { marks: shifted }) }
      }
      section = set(section, { ...grown, [`line:${id}`]: pinAt(line, section.body, ...place) })
    }
    section = set(section, leaving(section, lineIn(section, id)!))
  }
  const standing = lineIn(section, id)!
  const marks = sliceTextMarks(marksOf(section), standing.start, standing.end)
  const told = mintId()
  // After every take there is, whatever another device's clock says.
  const last = takesOf(section, id).at(-1)?.at ?? ''
  section = set(section, {
    [`take:${told}`]: { of: id, words: standing.quote, ...(marks.length && { marks }), at: at > last ? at : new Date(Date.parse(last) + 1).toISOString() },
    [`line:${id}`]: { ...standing, told },
  })
  return { doc: withSection(doc, section), line: id, start: standing.start, end: standing.end }
}

/** The page with another take of a line told, and the one it leaves kept as it was on the page. */
export function tellTake(doc: StudioDocument, sectionId: string, lineId: string, takeId: string): StudioDocument {
  const found = sectionOf(doc, sectionId)
  const section = found && linesStanding(found)
  const line = section && lineIn(section, lineId)
  const take = section && takesOf(section, lineId).find(({ id }) => id === takeId)
  if (!line || !take || (line.told === takeId && !takenOut(section, line)) || line.state !== 'attached') return doc
  const kept = withSection(doc, set(section, leaving(section, line)))
  return written(kept, sectionId, { ...line, told: takeId }, line.start, line.end, take.words, take.marks)
}

/** Words put where a line stands, with their formatting, and the line on them. */
function written(doc: StudioDocument, sectionId: string, line: KeptLine, start: number, end: number, words: string, own: readonly TextMark[] = []): StudioDocument {
  const section = sectionOf(doc, sectionId)!
  const { body } = section
  const by = words.length - (end - start)
  const marks = marksOf(section)
  // The take is told before its words are there, so that they are not taken for the other's.
  const next = updateSection(withSection(doc, set(section, { [`line:${line.id}`]: line })), sectionId, {
    body: body.slice(0, start) + words + body.slice(end),
    marks: [
      ...sliceTextMarks(marks, 0, start),
      ...own.map((mark) => ({ ...mark, start: mark.start + start, end: mark.end + start })),
      ...sliceTextMarks(marks, end, body.length).map((mark) => ({ ...mark, start: mark.start + end + by, end: mark.end + end + by })),
    ],
  })
  const to = sectionOf(next, sectionId)!
  const { whole: _whole, last: _last, ...rest } = line
  return withSection(next, set(to, { [`line:${line.id}`]: pinAt(rest as KeptLine, to.body, start, start + words.length) }))
}

/** The take before or after the one told; the last is followed by the first. */
export function stepTake(doc: StudioDocument, { sectionId, id, takes }: LineWithTakes, by: 1 | -1): StudioDocument {
  const at = takes.findIndex(({ told }) => told)
  return tellTake(doc, sectionId, id, takes[(at + by + takes.length) % takes.length]!.id)
}

/** A take deleted; the one before it is told where it was the one on the page. */
export function deleteTake(doc: StudioDocument, line: LineWithTakes, takeId: string): StudioDocument {
  const at = line.takes.findIndex(({ id }) => id === takeId)
  if (at < 0) return doc
  const other = (line.takes[at - 1] ?? line.takes[at + 1])!
  const next = line.takes[at]!.told && line.onPage ? tellTake(doc, line.sectionId, line.id, other.id) : doc
  const section = linesStanding(sectionOf(next, line.sectionId)!)
  const kept = lineIn(section, line.id)!
  // Off the page, the other one is what Put back puts there.
  const { whole, last: _last, ...rest } = kept
  const retold = kept.told === takeId && { [`line:${line.id}`]: { ...rest, ...whole, state: 'detached', told: other.id, quote: other.words } }
  return withSection(next, set(section, { ...retold, [`take:${takeId}`]: undefined }))
}

/** A line whose words were cut from the page, back on it: where what stood before it still stands, or
 *  as the section's last paragraph. */
export function putLineBack(doc: StudioDocument, sectionId: string, lineId: string): StudioDocument {
  const found = sectionOf(doc, sectionId)
  const section = found && linesStanding(found)
  const line = section && lineIn(section, lineId)
  if (!line || line.state === 'attached') return doc
  const { prefix } = line.whole ?? line
  const after = prefix.trim() ? section.body.indexOf(prefix) : -1
  const words = wordsOf(line)
  const marks = takesOf(section, lineId).find((take) => take.id === line.told && take.words === words)?.marks
  const at = after < 0 ? section.body.length : after + prefix.length
  const apart = after < 0 && section.body.trim() ? '\n\n' : ''
  const next = withSection(doc, section)
  const placed = apart ? updateSection(next, sectionId, { body: section.body + apart }) : next
  return written(placed, sectionId, line, at + apart.length, at + apart.length, words, marks)
}

/** The lines two readings of one section part: on the page before, and off it now. */
export const linesGone = (before: Section, now: Section): LineWithTakes[] => {
  if (before.body === now.body) return []
  const were = new Set(linesIn(before).filter(({ onPage }) => onPage).map(({ id }) => id))
  return were.size === 0 ? [] : linesIn(now).filter(({ id, onPage }) => !onPage && were.has(id))
}
