/**
 * Katib core: A NIGHT SOMETHING WAS TOLD (ADR 0262, SU-3): a gig. It is a page of its own. Its title is the
 * place, `day` is the day, and each row of it stands for a part written on another page (`Section.standsFor`)
 * with the name that part had, how it went, the take of each of its lines that was told, and in its body what
 * came out new, a line at a time.
 *
 * IT IS A RECORD. The part may be renamed, changed, cut or deleted after, and the order it was told from too:
 * the night says what it said. What becomes of a new line afterwards is kept on the line (`went:<id>`).
 *
 * NOTHING HERE IS COUNTED. How a part went is the writer's own word, and nothing adds them up.
 *
 * A PLACE is the words typed for it. Two are one place where a search would read them as the same; any
 * other difference is another place until the writer makes them one (`sameName`).
 */
import type { Section, StudioDocument } from './document'
import { insertSectionAt } from './document'
import { linesIn } from './lineTakes'
import { rowsOf } from './lineUp'
import { isPin, pinAt, type KeptLine, type LineTake, type ToldTake, type WentLine } from './pins'
import type { PageChange, PartChange } from './projectPlaces'
import { addDays, dayOf, isDay, todayIn, type Day } from './posts'
import { foldedText } from './searchNormalization'

export const OUTCOMES = ['laugh', 'no-laugh', 'not-told'] as const
export type Outcome = (typeof OUTCOMES)[number]

export const outcomeOf = ({ outcome }: Section): Outcome | null => (OUTCOMES.includes(outcome as Outcome) ? outcome! : null)

/** A property of one row set, or taken away; the same page where nothing changes. */
function withProperty(doc: StudioDocument, rowId: string, key: keyof Section, value: unknown): StudioDocument {
  const row = doc.sections.find(({ id }) => id === rowId)
  if (!row || row[key] === value) return doc
  const { [key]: _was, ...rest } = row as unknown as Record<string, unknown>
  const next = (value === undefined ? rest : { ...rest, [key]: value }) as unknown as Section
  return { ...doc, sections: doc.sections.map((one) => (one === row ? next : one)) }
}

/** How a part went; the same one again takes it back. */
export const mark = (doc: StudioDocument, rowId: string, outcome: Outcome): StudioDocument => {
  const row = doc.sections.find(({ id }) => id === rowId)
  return row ? withProperty(doc, rowId, 'outcome', outcomeOf(row) === outcome ? undefined : outcome) : doc
}

/* ---- the rows ------------------------------------------------------------------------------- */

const hasOwn = (row: Section): boolean => row.body.trim() !== '' || outcomeOf(row) !== null

/** The parts of the night. Where two people each put the same one in it is there once, unless both rows say
 *  something: nobody's words are left out. */
export function toldRows({ sections }: Pick<StudioDocument, 'sections'>): (Section & { standsFor: string })[] {
  const rows = sections.filter((row): row is Section & { standsFor: string } => typeof row.standsFor === 'string')
  const kept = new Map<string, Section>()
  for (const row of rows) if (!kept.has(row.standsFor) || (!hasOwn(kept.get(row.standsFor)!) && hasOwn(row))) kept.set(row.standsFor, row)
  return rows.filter((row) => kept.get(row.standsFor) === row || hasOwn(row))
}

/** The section of the night itself, for what it was like: the one its page was made with. */
export const ofTheNight = ({ sections }: Pick<StudioDocument, 'sections'>): Section | null => sections.find(({ standsFor }) => standsFor === undefined) ?? null

/** The take told of each line that has several. */
const toldNow = (part: Section): Record<`tells:${string}`, ToldTake> =>
  Object.fromEntries(
    linesIn(part).flatMap(({ id, onPage, takes }) => {
      const told = onPage && takes.find((take) => take.told)
      return told ? [[`tells:${id}`, { take: told.id, words: told.words }]] : []
    }),
  )

const rowFor = (part: Section, name: string, id: string): Section => ({ id, title: name, body: '', standsFor: part.id, ...toldNow(part) })

/** A part put on the night, after the others. */
export function tellIn(night: StudioDocument, part: Section, name: string, id: string): StudioDocument {
  return night.sections.some(({ standsFor }) => standsFor === part.id) ? night : insertSectionAt(night, rowFor(part, name, id), night.sections.length)
}

/** The order that was told: its parts in their order, each as it is now. What the night has already stays: a
 *  row that says something keeps its words, and the empty ones of another order go. */
export function toldAs(night: StudioDocument, order: StudioDocument, parts: ReadonlyMap<string, Section>, nameOf: (part: Section) => string, mintId: () => string): StudioDocument {
  const had = new Map(toldRows(night).map((row) => [row.standsFor, row]))
  const own = night.sections.filter(({ standsFor }) => standsFor === undefined)
  const rows = rowsOf(order).flatMap(({ of }) => {
    const part = parts.get(of)
    const row = had.get(of)
    had.delete(of)
    return row ?? (part ? rowFor(part, nameOf(part), mintId()) : [])
  })
  return { ...night, toldFrom: { id: order.id, title: order.title }, sections: [...own, ...rows, ...[...had.values()].filter(hasOwn)] }
}

export const takeOff = (night: StudioDocument, rowId: string): StudioDocument => ({ ...night, sections: night.sections.filter(({ id }) => id !== rowId) })

export interface ToldLine extends ToldTake {
  line: string
}
/** The takes told that night, with their words as they were. */
export const tellsOf = (row: Section): ToldLine[] =>
  Object.entries(row).flatMap(([key, told]: [string, ToldTake | null | undefined]) => (key.startsWith('tells:') && typeof told?.take === 'string' && typeof told.words === 'string' ? [{ line: key.slice(6), take: told.take, words: told.words }] : []))

/** Another take was the one told. */
export const setToldTake = (night: StudioDocument, rowId: string, line: string, told: ToldTake): StudioDocument => withProperty(night, rowId, `tells:${line}`, told)

/** The day a night is of: the one its first joke was told on. After midnight it is still the night before
 *  where that is the day the writer gave it. */
export function dayOfNight(began: Date, given: Day | null): Day {
  const day = todayIn(undefined, began)
  return given !== null && given === addDays(day, -1) && began.getHours() < 6 ? given : day
}

/* ---- what came out new ---------------------------------------------------------------------- */

export interface NewLine {
  start: number
  end: number
  words: string
  /** What became of it, or null. */
  went: { key: `went:${string}`; to: WentLine['to']; part: string } | null
}

/** The lines written under a part that night, without the empty ones. */
export function newLines(row: Section): NewLine[] {
  const went = Object.entries(row).flatMap(([key, pin]) => (key.startsWith('went:') && isPin(pin) && pin.state === 'attached' ? [{ key: key as `went:${string}`, pin: pin as WentLine }] : []))
  const lines: NewLine[] = []
  let from = 0
  for (const line of row.body.split('\n')) {
    const words = line.trim()
    if (words !== '') {
      const start = from + line.indexOf(words)
      const end = start + words.length
      const own = went.find(({ pin }) => pin.start < end && pin.end > start)
      lines.push({ start, end, words, went: own ? { key: own.key, to: own.pin.to, part: own.pin.part } : null })
    }
    from += line.length + 1
  }
  return lines
}

export interface WhereTo {
  /** The night's page, its row and the line of it. */
  night: StudioDocument
  row: Section
  line: Pick<NewLine, 'start' | 'end' | 'words'>
  mintId: () => string
}

const wentOn = ({ night, row, line, mintId }: WhereTo, to: WentLine['to'], part: string): PageChange => {
  const id = mintId()
  return { id: night.id, texts: [], parts: [{ id: row.id, key: `went:${id}`, from: undefined, to: pinAt({ id, to, part } as WentLine, row.body, line.start, line.end) }] }
}

/** The line as the part's last one. */
export function addToPart(where: WhereTo, page: StudioDocument, part: Section): PageChange[] {
  const end = part.body.length
  const apart = part.body.trim() === '' || part.body.endsWith('\n\n') ? '' : part.body.endsWith('\n') ? '\n' : '\n\n'
  return [
    { id: page.id, texts: [{ kind: 'words', path: ['sections', { id: part.id }, 'body'], sectionId: part.id, before: part.body, places: [[{ start: end, end, replacement: apart + where.line.words }]] }] },
    wentOn(where, 'part', part.id),
  ]
}

/** The line as a part of its own, after the last one. */
export function asNewPart(where: WhereTo, page: StudioDocument): PageChange[] {
  const id = where.mintId()
  const part: Section = { id, title: '', body: where.line.words }
  return [{ id: page.id, texts: [], parts: [{ id, key: null, from: undefined, to: part }] }, wentOn(where, 'new', id)]
}

/** What a new line can be another take of: the part's lines that have takes, and each of its others. */
export interface TakeOfWhat {
  /** The line it is one more take of, or null where it would be the second. */
  line: string | null
  start: number
  end: number
  words: string
}
export function linesToTakeOf(part: Section): TakeOfWhat[] {
  const lines = linesIn(part).filter(({ onPage }) => onPage)
  const held = lines.map(({ id, start, end, takes }): TakeOfWhat => ({ line: id, start, end, words: takes.find(({ told }) => told)!.words }))
  let from = 0
  const others = part.body.split('\n').flatMap((line): TakeOfWhat[] => {
    const words = line.trim()
    const start = from + line.indexOf(words)
    from += line.length + 1
    return words === '' || held.some((one) => one.start < start + words.length && one.end > start) ? [] : [{ line: null, start, end: start + words.length, words }]
  })
  return [...held, ...others].sort((a, b) => Number(a.line === null) - Number(b.line === null) || a.start - b.start)
}

/** The line kept as a take. The page goes on telling the one it tells. */
export function asTake(where: WhereTo, page: StudioDocument, part: Section, of: TakeOfWhat, at: string): PageChange[] {
  const { mintId, line } = where
  const parts: PartChange[] = []
  const put = (key: keyof Section, to: unknown) => parts.push({ id: part.id, key, from: undefined, to })
  const id = of.line ?? mintId()
  let after = at
  if (of.line === null) {
    const first = mintId()
    put(`take:${first}`, { of: id, words: of.words, at } satisfies LineTake)
    put(`line:${id}`, pinAt({ id, told: first } as KeptLine, part.body, of.start, of.end))
    after = new Date(Date.parse(at) + 1).toISOString()
  } else {
    // After every take there is, whatever another device's clock says.
    const last = Object.entries(part).flatMap(([key, take]) => (key.startsWith('take:') && (take as LineTake).of === id ? [(take as LineTake).at] : [])).sort().at(-1) ?? ''
    if (at <= last) after = new Date(Date.parse(last) + 1).toISOString()
  }
  put(`take:${mintId()}`, { of: id, words: line.words, at: after } satisfies LineTake)
  return [{ id: page.id, texts: [], parts }, wentOn(where, 'take', part.id)]
}

/* ---- the nights of a part, and of a place --------------------------------------------------- */

const spaced = (name: string) => foldedText(name.trim().replace(/\s+/gu, ' '))
/** Two names a search would read as the same. An empty one is no place. */
export const isSamePlace = (a: string, b: string): boolean => spaced(a) !== '' && spaced(a) === spaced(b)

/** The last night first; one with no day before them all, as it was only just made. */
export const byNight = <T extends Pick<StudioDocument, 'day' | 'createdAt'>>(nights: readonly T[]): T[] =>
  [...nights].sort((a, b) => {
    const [x, y] = [dayOf(a) ?? '~', dayOf(b) ?? '~']
    return x < y ? 1 : x > y ? -1 : a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0
  })

export interface NightOfPart {
  night: StudioDocument
  row: Section
}
/** The nights each part was on, the last first. */
export function nightsOfParts(nights: readonly StudioDocument[]): ReadonlyMap<string, readonly NightOfPart[]> {
  const of = new Map<string, NightOfPart[]>()
  for (const night of byNight(nights)) for (const row of toldRows(night)) {
    const had = of.get(row.standsFor)
    if (had) had.push({ night, row })
    else of.set(row.standsFor, [{ night, row }])
  }
  return of
}

/** The day each part was last told at a place, up to today. One marked as not told was not, and a night with
 *  no mark on it was told as it stands. */
export function toldAt(nights: readonly StudioDocument[], place: string, today: Day): ReadonlyMap<string, Day> {
  const heard = new Map<string, Day>()
  if (spaced(place) === '') return heard
  for (const night of nights) {
    const day = dayOf(night)
    if (day === null || day > today || !isSamePlace(night.title, place)) continue
    for (const row of toldRows(night)) if (outcomeOf(row) !== 'not-told' && (heard.get(row.standsFor) ?? '') < day) heard.set(row.standsFor, day)
  }
  return heard
}

/** The places there are, each as it was last written, the last played first. */
export function placesOf(nights: readonly Pick<StudioDocument, 'title' | 'day' | 'createdAt'>[]): string[] {
  const seen = new Set<string>()
  return byNight(nights).flatMap(({ title }) => {
    const key = spaced(title)
    if (key === '' || seen.has(key)) return []
    seen.add(key)
    return [title.trim()]
  })
}

/** Every night at one place, and every order to be told there next, given the name of another: the two are
 *  one room. */
export function sameName(nights: readonly StudioDocument[], orders: readonly StudioDocument[], from: string, to: string): PageChange[] {
  const named = (kind: 'title' | 'place') => (page: StudioDocument): PageChange[] => {
    const before = page[kind] ?? ''
    return isSamePlace(before, from) && before !== to ? [{ id: page.id, texts: [{ kind, path: [kind], before, places: [[{ start: 0, end: before.length, replacement: to }]] }] }] : []
  }
  return [...nights.flatMap(named('title')), ...orders.flatMap(named('place'))]
}

/* ---- one that went out ---------------------------------------------------------------------- */

export const publishedOn = ({ publishedOn: day }: Section): Day | null => (isDay(day) ? day : null)
export const setPublishedOn = (doc: StudioDocument, sectionId: string, day: Day | null): StudioDocument => withProperty(doc, sectionId, 'publishedOn', day ?? undefined)
