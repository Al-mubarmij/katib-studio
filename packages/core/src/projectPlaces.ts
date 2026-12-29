/**
 * Katib core: EVERY PLACE A PROJECT WRITES SOME WORDS (ADR 0258 point 13), for Find in project: which
 * page, which of its texts, and the line around it; and other words put at the places the writer ticked.
 *
 * WHAT IS SEARCHED is every text a page holds: its title and headings, its words, what is written for
 * whoever works from it, what is published beside it, its translations and its comments; and the project's
 * Brief, its materials, once each, and what was cut from its pages. An answer (`RangeComment.verdict`) keeps the words
 * it was given for, which are a record and are neither found nor changed.
 *
 * ONE MATCHER. Words are matched as Find matches them (`findSearchSpans`). What is here before it only
 * says which lines are worth reading letter by letter, and lets through more than it, never less.
 *
 * A LINE THAT RESTS ON THE WORDS WITHOUT WRITING THEM is a place too: the writer linked it to a passage
 * of a material that holds them («أقل من 3 ريالات للفنجان», linked to the price). It is shown and held
 * with the rest, and there is nothing in it to replace.
 *
 * A TEXT THAT CHANGED SINCE THE LIST WAS MADE. The change is found as the one stretch the two readings
 * do not share. A place outside it is where it was, moved along; one that touches it is left and named.
 * Taking a replacing back works the same way, so what somebody wrote since stays.
 *
 * Pure, and fetched when Find in project opens.
 */
import { countedOf } from './count'
import { applyTextEdits, type TextEdit } from './textEdits'
import { formAfter, inTheDigitsOf, isSameNoun, nounAfter, nounFor, nounOf, numberIn, spelledOut, type NounAfter, type Spelled } from './countedNouns'
import type { MaterialItem, Section, StudioDocument } from './document'
import { updateSection } from './document'
import { editInPlace, exactQuotesIn, isQuoted } from './editsInPlace'
import { isOnlyItsKind, rowSlotOf, unitsOf } from './numberedRows'
import { linesIn } from './lineTakes'
import { isToldKey } from './pins'
import { findSearchSpans } from './searchNormalization'
import type { Format } from './types'

/** What a text is, on its page. The studio has the words for each. */
export type TextKind =
  | 'title' | 'place' | 'heading' | 'words' | 'take' | 'handoffNote' | 'meaning' | 'mustSay' | 'soundCue'
  | 'titleOption' | 'thumbnailText' | 'description' | 'tags' | 'pinnedComment' | 'chapter' | 'sponsor'
  | 'shot' | 'onScreen' | 'quoteCard' | 'short' | 'teaser'
  | 'translation' | 'translationNote'
  | 'pile' | 'example'
  | 'comment' | 'material' | 'cut' | 'brief' | 'fact'

/** Where a text is kept: names of fields, and `{ id }` for the one of a list with that id. */
type Path = readonly (string | { id: string })[]

export interface Text {
  kind: TextKind
  path: Path
  text: string
  sectionId?: string
  /** The language of a translation, the person of a comment, the title of a material or a cut, the name of a fact, the pile of an example. */
  of?: string
  /** Found, and never replaced. */
  fixed?: true
}

/** A page of the project, or its Brief. */
export interface Searched {
  id: string
  texts: readonly Text[]
  /** The page, where it is one. */
  doc?: StudioDocument
}

type Held = Record<string, unknown> | readonly unknown[] | undefined
const step = (held: unknown, key: Path[number]): unknown =>
  typeof key === 'string' ? (held as Record<string, unknown> | undefined)?.[key] : (held as readonly { id: string }[] | undefined)?.find?.(({ id }) => id === key.id)

const textAt = (held: unknown, path: Path): string | undefined => {
  const found = path.reduce(step, held)
  return typeof found === 'string' ? found : undefined
}

/** The same with other words at that path, and everything beside them as it was. */
function withText<T>(held: T, [key, ...rest]: Path, text: string): T {
  if (key === undefined) return text as T
  if (typeof key !== 'string') return (held as readonly { id: string }[]).map((one) => (one.id === key.id ? withText(one, rest, text) : one)) as T
  return { ...held, [key]: withText((held as Record<string, unknown>)[key], rest, text) } as T
}

/** The takes of its lines that the page does not have (ADR 0262). */
const untold = (section: Section): string[] => linesIn(section).flatMap(({ onPage, takes }) => takes.flatMap(({ id, told }) => (told && onPage ? [] : [id])))

/** The texts of a page, in the order it is read. */
export function textsOf(doc: StudioDocument): Text[] {
  const texts: Text[] = []
  const add = (kind: TextKind, path: Path, more?: Partial<Text>) => {
    const text = textAt(doc, path)
    if (text?.trim()) texts.push({ kind, path, text, ...more })
  }
  const each = (kind: TextKind | ((item: { kind?: string }) => TextKind), path: Path, fields: readonly string[], more?: Partial<Text>) => {
    for (const { id, ...item } of (path.reduce<unknown>(step, doc) ?? []) as readonly { id: string; kind?: string; anchor?: { sectionId?: string } }[])
      for (const field of fields) add(typeof kind === 'function' ? kind(item) : kind, [...path, { id }, field], { ...(item.anchor?.sectionId && { sectionId: item.anchor.sectionId }), ...more })
  }
  const eachKey = (kind: TextKind, path: Path, more?: (key: string) => Partial<Text>) => {
    for (const key of Object.keys((path.reduce<unknown>(step, doc) as Held) ?? {})) add(kind, [...path, key], more?.(key))
  }

  add('title', ['title'])
  add('place', ['place'])
  const comments = (doc.comments ?? []).map((comment) => [comment.anchor.sectionId, comment] as const)
  for (const section of doc.sections) {
    const at = ['sections', { id: section.id }] as const
    const more = { sectionId: section.id }
    add('heading', [...at, 'title'], more)
    add('words', [...at, 'body'], more)
    for (const id of untold(section)) add('take', [...at, `take:${id}`, 'words'], { ...more, fixed: true })
    // The words a take had on the night it was told, which may be nowhere else now.
    for (const key of Object.keys(section)) if (isToldKey(key)) add('take', [...at, key, 'words'], { ...more, fixed: true })
    for (const note of ['meaning', 'handoffNote', 'mustSay', 'soundCue'] as const) add(note, [...at, note], more)
    for (const [, comment] of comments.filter(([sectionId]) => sectionId === section.id)) commentTexts(comment.id, more)
  }
  for (const [, comment] of comments.filter(([sectionId]) => !doc.sections.some(({ id }) => id === sectionId))) commentTexts(comment.id)
  function commentTexts(id: string, more?: Partial<Text>) {
    const comment = doc.comments!.find((one) => one.id === id)!
    const at = ['comments', { id }] as const
    add('comment', [...at, 'body'], { ...more, of: comment.author?.name, fixed: true })
    comment.replies?.forEach((reply) => add('comment', [...at, 'replies', { id: reply.id }, 'body'], { ...more, of: reply.author?.name, fixed: true }))
  }

  each('titleOption', ['packaging', 'titles'], ['text'])
  each('thumbnailText', ['packaging', 'thumbnailTexts'], ['text'])
  for (const kind of ['description', 'tags', 'pinnedComment'] as const) add(kind, ['packaging', kind])
  eachKey('chapter', ['packaging', 'chapterLabels'], (sectionId) => ({ sectionId }))
  eachKey('sponsor', ['packaging', 'sponsor'])
  each('shot', ['deliverables', 'shots'], ['visual', 'source', 'notes', 'delivery'])
  each(({ kind }) => (kind === 'quote-card' ? 'quoteCard' : 'onScreen'), ['deliverables', 'screenNotes'], ['quoteText', 'primary', 'secondary'])
  for (const sectionId of Object.keys(doc.deliverables?.shorts ?? {})) eachKey('short', ['deliverables', 'shorts', sectionId], () => ({ sectionId }))
  eachKey('teaser', ['deliverables', 'teaser'])

  for (const { id, language } of doc.translations ?? []) {
    const more = (sectionId: string) => ({ sectionId, of: language })
    eachKey('translation', ['translations', { id }, 'sections'], more)
    eachKey('translationNote', ['translations', { id }, 'notes'], more)
  }
  // What was counted is other people's words, and stays as they wrote it (ADR 0261).
  each('pile', ['piles'], ['name'])
  for (const { id, pile, aside } of countedOf(doc)) if (!aside) add('example', ['counted', { id }, 'text'], { of: doc.piles?.find((one) => one.id === pile)?.name, fixed: true })
  return texts
}


const pages = new WeakMap<StudioDocument, Searched>()
/** A page as it is searched, made once for as long as the page stays the same. */
export function searchedPage(doc: StudioDocument): Searched {
  const held = pages.get(doc) ?? { id: doc.id, texts: textsOf(doc), doc }
  pages.set(doc, held)
  return held
}

/** The ids the materials and the Brief go by, which are no pages. */
export const MATERIALS = 'the-materials'
export const BRIEF = 'the-brief'
export const searchedBrief = (fields: Readonly<Record<string, string>>): Searched => ({
  id: BRIEF,
  texts: Object.entries(fields).flatMap(([id, text]): Text[] => (text.trim() ? [{ kind: 'brief', path: ['fields', id], text, of: id }] : [])),
})

/** The project's materials, each once (`projectMaterials.ts`), as they are searched. */
export const searchedMaterials = (materials: readonly MaterialItem[]): Searched => ({
  id: MATERIALS,
  texts: materials.flatMap(({ id, title, body }) =>
    [{ at: 'title', text: title }, { at: 'body', text: body }].flatMap(({ at, text }): Text[] =>
      text?.trim() ? [{ kind: 'material', path: ['materials', { id }, at], text, of: title, fixed: true }] : [],
    ),
  ),
})

/** What was cut from a page, as it is searched. It is found and put back, and never changed where it is kept. */
export const searchedCuts = (pageId: string, cuts: readonly { id: string; title: string; section: Pick<Section, 'body'> & Partial<Section> }[]): Searched => ({
  id: pageId,
  texts: cuts.flatMap(({ id, title, section }) =>
    [{ at: 'title', text: title }, { at: 'body', text: section.body }, ...untold(section as Section).map((take) => ({ at: `take:${take}`, text: section[`take:${take}`]!.words }))].flatMap(({ at, text }): Text[] =>
      text.trim() ? [{ kind: 'cut', path: ['cuts', { id }, at], text, of: title, fixed: true }] : [],
    ),
  ),
})

/* ---- What is looked for ------------------------------------------------------------------ */

export interface Finder {
  query: string
  /** The number typed, where that is all that was. */
  number: number | null
  /** Every reading of it: the words themselves first, then the number written in words. */
  readings: readonly { folded: string; words: string; spelled?: Spelled }[]
}

/** Only to say which lines to read: it folds all that Find folds, and more. */
const fold = (text: string): string =>
  text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\p{M}\p{Bidi_Control}ـ]/gu, '')
    .replace(/[آأإٱ]/g, 'ا')
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0))

/** What these words are looked for as, or null for nothing typed. */
export function finderFor(typed: string): Finder | null {
  const query = typed.trim()
  if (!fold(query)) return null
  const whole = numberIn(query)
  const number = whole && !whole.rest ? whole.number : null
  return {
    query,
    number,
    readings: [{ folded: fold(query), words: query }, ...(number === null ? [] : spelledOut(number).map((spelled) => ({ folded: fold(spelled.words), words: spelled.words, spelled })))],
  }
}

export interface Place {
  /** The same for one place as long as the texts before it hold as many. */
  id: string
  pageId: string
  text: Text
  /** Where the words stand in the text. For a number, the noun it counts goes with it. */
  start: number
  end: number
  found: string
  /** The line they are in, and where in it. */
  line: string
  at: number
  /** The number is written in words. */
  spelled?: Spelled
  noun?: NounAfter
  /** These digits are part of a longer number. */
  inLonger?: true
  /** These are another's words, letter for letter (ADR 0257 VD-5). */
  quoted?: true
  /** It writes none of the words: it was linked to this passage of a material, which does. */
  restsOn?: string
}

/** May other words be put at this place? */
export const canReplace = ({ text, quoted, restsOn }: Place): boolean => !text.fixed && !quoted && restsOn === undefined
/** Can this place be ticked, to be held or replaced? */
export const canTick = (place: Place): boolean => canReplace(place) || place.restsOn !== undefined

const folded = new WeakMap<Text, string>()
const LETTER = /[\p{L}\p{M}\p{N}]/u

/** The places of one page, in the order it is read. `limit` is as many as are wanted. */
export function placesIn(page: Searched, finder: Finder, format: Pick<Format, 'structureTemplate'> | null | undefined, limit = Infinity): Place[] {
  const places: Place[] = []
  const links = (page.doc?.passageLinks ?? []).filter(({ manuscript, material }) => manuscript.state === 'attached' && finder.readings.some((reading) => fold(material.quote).includes(reading.folded)))
  const slots = format?.structureTemplate ?? []
  for (const text of page.texts) {
    if (places.length >= limit) break
    // The word for its kind, over a part, is the studio's and not the writer's.
    if (text.kind === 'heading' && slots.some((slot) => slot.role === roleOf(page, text) && isOnlyItsKind(text.text, slot))) continue
    let plain = folded.get(text)
    if (plain === undefined) folded.set(text, (plain = fold(text.text)))
    const readings = finder.readings.filter((reading) => plain.includes(reading.folded))
    const linked = text.kind === 'words' ? links.filter(({ manuscript }) => manuscript.sectionId === text.sectionId) : []
    if (readings.length === 0 && linked.length === 0) continue
    const quotes = text.kind === 'words' && page.doc ? exactQuotesIn(page.doc, text.sectionId!) : []
    const here: Place[] = []
    const key = `${page.id} ${text.path.map((part) => (typeof part === 'string' ? part : part.id)).join('.')}`
    let from = 0
    for (const line of text.text.split('\n')) {
      if (places.length + here.length >= limit) break
      const inLine: Place[] = []
      for (const { words, folded: wanted, spelled } of readings.filter((reading) => fold(line).includes(reading.folded)))
        for (const span of findSearchSpans(line, words, { limit })) {
          if (inLine.some((other) => span.start < other.at + other.found.length && other.at < span.end)) continue
          if (spelled && !standsAlone(line, span)) continue
          const noun = finder.number !== null && !insideNumber(line, span) ? nounAfter(line.slice(span.end)) : null
          const end = span.end + (noun?.length ?? 0)
          const place: Place = { id: '', pageId: page.id, text, start: from + span.start, end: from + end, found: line.slice(span.start, span.end), line, at: span.start }
          if (spelled) place.spelled = spelled
          if (noun) place.noun = noun
          if (/^\d/.test(wanted) || /\d$/.test(wanted)) if (insideNumber(line, span)) place.inLonger = true
          if (isQuoted(quotes, place.start, place.start + place.found.length)) place.quoted = true
          inLine.push(place)
        }
      here.push(...inLine.sort((a, b) => a.start - b.start))
      from += line.length + 1
    }
    here.forEach((place, i) => (place.id = `${key} ${i}`))
    for (const { id, manuscript, material } of linked) {
      if (here.some((place) => place.start < manuscript.end && manuscript.start < place.end)) continue
      const start = text.text.lastIndexOf('\n', manuscript.start - 1) + 1
      const line = text.text.slice(start).split('\n', 1)[0]!
      here.push({ id: `${key} ${id}`, pageId: page.id, text, start: manuscript.start, end: manuscript.end, found: line.slice(manuscript.start - start, manuscript.end - start), line, at: manuscript.start - start, restsOn: material.quote })
    }
    places.push(...here.sort((a, b) => a.start - b.start))
  }
  return places.slice(0, limit)
}

const roleOf = ({ doc }: Searched, { sectionId }: Text) => doc?.sections.find(({ id }) => id === sectionId)?.role

/** 89 in 1890, in 89.5 and in 1,089. */
const insideNumber = (line: string, { start, end }: { start: number; end: number }) =>
  /\p{Nd}(?:[.,٫٬])?$/u.test(line.slice(Math.max(0, start - 2), start)) || /^(?:[.,٫٬])?\p{Nd}/u.test(line.slice(end, end + 2))
/** «ثلاثة» by itself or after one of the letters Arabic joins to a word, and not inside a longer one. */
const standsAlone = (line: string, { start, end }: { start: number; end: number }) => !LETTER.test(line.charAt(end)) && /(?:^|[^\p{L}\p{M}\p{N}])[وفبلك]?$/u.test(line.slice(Math.max(0, start - 3), start))

/** "slide 6": which numbered row of its page a place stands in, where it stands in one. */
export function rowOfPlace({ text }: Place, sections: readonly Section[], format: Pick<Format, 'structureTemplate'> | null | undefined): string | null {
  const section = sections.find(({ id }) => id === text.sectionId)
  const slot = section && rowSlotOf(format, section)
  if (!slot) return null
  const rows = unitsOf(sections, format).filter(([first]) => rowSlotOf(format, first!) === slot)
  return `${slot.rows.count[0]} ${rows.findIndex((row) => row.includes(section)) + 1}`
}

/* ---- What is put there ------------------------------------------------------------------- */

/** One way the number is written, with its noun, and what will be written in its place. */
export interface Writing {
  key: string
  /** As it is written. */
  text: string
  places: number
  /** As it will be, or '' where only the writer can say. */
  becomes: string
}

/** The words that are changed: the number, with its noun. */
const stretch = ({ line, at, start, end }: Place) => line.slice(at, at + end - start)
const keyOf = (place: Place) => fold(stretch(place)).replace(/(\S)ا(?=\s|$)/gu, '$1')

/** "One hundred and nine" where "Eighty-nine" began the sentence. */
const beginningAs = (was: string, will: string) => (/^\p{Lu}/u.test(was) ? will.charAt(0).toLocaleUpperCase('en') + will.slice(1) : will)

/** What is written at a place when `typed` is typed, before the writer says otherwise; '' where only they can say. */
export function becomes(place: Place, finder: Finder, typed: string): string {
  const { found, noun, spelled } = place
  const to = finder.number === null ? null : numberIn(typed)
  const rest = stretch(place).slice(found.length)
  if (!to) return spelled ? '' : inTheDigitsOf(found, typed) + rest
  let tail = rest
  if (to.rest && noun && isSameNoun(noun, to.rest.split(/\s/, 1)[0]!))
    // "109 ريالات", typed whole over "89 ريالًا": the noun is the new one, and goes in once.
    tail = noun.gap + to.rest + (/\s/.test(to.rest) ? '' : noun.between + nounFor(noun, to.number).adjective)
  else if (to.rest) tail = ` ${to.rest}${rest}`
  else if (noun && formAfter(to.number) !== formAfter(finder.number!)) {
    const after = nounFor(noun, to.number)
    tail = noun.gap + after.noun + noun.between + after.adjective
  }
  if (spelled) {
    const said = spelled.as(to.number, noun ? nounOf(noun.noun) : undefined)
    return said === null ? '' : beginningAs(found, said) + tail
  }
  return inTheDigitsOf(found, typed.trim().slice(0, typed.trim().length - to.rest.length).trim()) + tail
}

/**
 * The ways a number is written that are not only the number put there: its noun changes, or it is
 * written in words. None where the words are no number.
 */
export function writingsOf(places: readonly Place[], finder: Finder, typed: string): Writing[] {
  if (finder.number === null || !numberIn(typed)) return []
  const writings = new Map<string, Writing>()
  for (const place of places) {
    if (!canReplace(place) || place.inLonger) continue
    const text = stretch(place)
    const will = becomes(place, finder, typed)
    if (!place.spelled && will === inTheDigitsOf(place.found, typed.trim()) + text.slice(place.found.length)) continue
    const key = keyOf(place)
    const same = writings.get(key)
    if (same) same.places += 1
    else writings.set(key, { key, text, places: 1, becomes: will })
  }
  return [...writings.values()].sort((a, b) => b.places - a.places)
}

/** What is put at a place, or null where nothing is: `said` is what the writer typed for one way it is written. */
export function putAt(place: Place, finder: Finder, typed: string, said: Readonly<Record<string, string>>): string | null {
  if (!canReplace(place)) return null
  const own = finder.number === null || place.inLonger ? undefined : said[keyOf(place)]
  const words = own === undefined ? becomes(place, finder, typed) : beginningAs(place.found, inTheDigitsOf(place.found, own.trim()))
  return words === '' && (place.spelled || own !== undefined) ? null : words
}

/** Words changed in one text, and the text before and after, so the same can be done again or taken back. */
export interface TextChange {
  kind: TextKind
  path: Path
  sectionId?: string
  before: string
  /** The edits of each place, which are made together or not at all. */
  places: readonly (readonly TextEdit[])[]
}

/** The number and its noun as two edits, so a comment on the number alone stays on it, and only what changes. */
function editsAt({ start, end, found, noun }: Place, replacement: string): TextEdit[] {
  const middle = start + found.length
  const last = noun && new RegExp(`^(.*\\S)\\s+(\\S+${noun.adjective ? '\\s+\\S+' : ''})$`, 'su').exec(replacement)
  if (!last || !isSameNoun(noun, last[2]!.split(/\s/, 1)[0]!)) return [{ start, end, replacement }]
  const number = { start, end: middle, replacement: last[1]! }
  const counted = { start: middle + noun.gap.length, end, replacement: last[2]! }
  return [...(last[1] === found ? [] : [number]), ...(last[2] === noun.noun + noun.between + noun.adjective ? [] : [counted])]
}

/** The ticked places as changes, a text at a time. */
export function changesAt(places: readonly Place[], put: (place: Place) => string | null): TextChange[] {
  const changes = new Map<Text, TextChange & { places: TextEdit[][] }>()
  for (const place of places) {
    const replacement = put(place)
    if (replacement === null || replacement === stretch(place)) continue
    const { text } = place
    const change = changes.get(text) ?? { kind: text.kind, path: text.path, before: text.text, places: [], ...(text.sectionId && { sectionId: text.sectionId }) }
    change.places.push(editsAt(place, replacement))
    changes.set(text, change)
  }
  return [...changes.values()]
}

/** The same places in the words as they are now, without those whose words changed since. */
function stillThere({ before, places }: TextChange, now: string): TextEdit[][] {
  const most = Math.min(before.length, now.length)
  let head = 0
  while (head < most && before[head] === now[head]) head += 1
  let tail = 0
  while (tail < most - head && before.at(-1 - tail) === now.at(-1 - tail)) tail += 1
  const [from, to, by] = [head, before.length - tail, now.length - before.length]
  return places.flatMap((edits) => {
    const [start, end] = [edits[0]!.start, edits.at(-1)!.end]
    if (now === before || end <= from) return [[...edits]]
    return start >= to ? [edits.map((edit) => ({ ...edit, start: edit.start + by, end: edit.end + by }))] : []
  })
}

export interface Changed<T> {
  held: T
  /** What was changed, on the words as they were at that moment. */
  done: TextChange[]
  /** How many places were left, because their words had changed or are gone. */
  missed: number
}

/** The changes made in a page, or in the Brief. A page's words go through the one funnel, so formatting, comments and links hold. */
export function makeChanges<T extends object>(held: T, changes: readonly TextChange[]): Changed<T> {
  let next: object = held
  const done: TextChange[] = []
  let missed = 0
  for (const change of changes) {
    const now = textAt(next, change.path)
    const places = now === undefined ? [] : stillThere(change, now)
    missed += change.places.length - places.length
    if (now === undefined || places.length === 0) continue
    const edits = places.flat()
    const after = applyTextEdits(now, edits)
    if (change.kind === 'words') next = editInPlace(next as StudioDocument, change.sectionId!, edits)
    else if (change.kind === 'heading') next = updateSection(next as StudioDocument, change.sectionId!, { title: after })
    else next = withText(next, change.path, after)
    done.push({ ...change, before: now, places })
  }
  return { held: next as T, done, missed }
}

/** The changes that take these back. */
export const theWayBack = (changes: readonly TextChange[]): TextChange[] =>
  changes.map((change) => {
    let by = 0
    const places = change.places.map((edits) =>
      edits.map(({ start, end, replacement }) => {
        const back = { start: start + by, end: start + by + replacement.length, replacement: change.before.slice(start, end) }
        by += replacement.length - (end - start)
        return back
      }),
    )
    return { ...change, before: applyTextEdits(change.before, change.places.flat()), places }
  })

/* ---- One act on several pages ------------------------------------------------------------- */

/** One property of a part put there, changed or taken away; or, with no key, the part itself, which goes
 *  after the last. */
export interface PartChange {
  id: string
  key: keyof Section | null
  from: unknown
  to: unknown
}

/** What one act does to one page, or to the Brief: words changed in its texts, what its parts hold beside
 *  their words, or the stage it is at.
 *  It holds what was there and what goes there, so the same act can be taken back and made again. */
export interface PageChange {
  /** The page's id, or `BRIEF`. */
  id: string
  texts: readonly TextChange[]
  parts?: readonly PartChange[]
  stage?: { from: string | undefined; to: string | undefined }
}

/** What was put there is still what is there: a mark on words by its id, since the words around it move it. */
const stands = (key: PartChange['key'], a: unknown, b: unknown): boolean =>
  JSON.stringify(a) === JSON.stringify(b) || (key?.startsWith('went:') === true && (a as { id?: string } | undefined)?.id === (b as { id?: string } | undefined)?.id)

function changeParts(doc: StudioDocument, changes: readonly PartChange[]): { doc: StudioDocument; done: PartChange[] } {
  let sections = doc.sections
  const done: PartChange[] = []
  for (const change of changes) {
    const { id, key, from, to } = change
    const part = sections.find((one) => one.id === id)
    if (!stands(key, key === null ? part : part?.[key], from) || (key !== null && !part)) continue
    if (key === null) sections = to === undefined ? sections.filter((one) => one !== part) : [...sections, to as Section]
    else {
      const { [key]: _was, ...rest } = part as unknown as Record<string, unknown>
      const next = (to === undefined ? rest : { ...rest, [key]: to }) as unknown as Section
      sections = sections.map((one) => (one === part ? next : one))
    }
    done.push(change)
  }
  return { doc: sections === doc.sections ? doc : { ...doc, sections }, done }
}

/** The change made, as far as the page still is what it was made for; `done` is what was. */
export function changePage<T extends object>(held: T, change: PageChange): { held: T; done: PageChange; missed: number } {
  // What a part holds on its words is put on the words it was made for, and taken off again after they are back.
  const parts = change.parts && changeParts(held as unknown as StudioDocument, change.parts)
  const { held: next, done, missed } = makeChanges(parts ? (parts.doc as unknown as T) : held, change.texts)
  const { stage } = change
  const moves = stage && (next as { episodeStage?: string }).episodeStage === stage.from
  const { episodeStage: _was, ...rest } = next as { episodeStage?: string }
  return {
    held: moves ? ({ ...rest, ...(stage.to !== undefined && { episodeStage: stage.to }) } as T) : next,
    done: { id: change.id, texts: done, ...(parts && { parts: parts.done }), ...(moves && { stage }) },
    missed: missed + (change.parts?.length ?? 0) - (parts?.done.length ?? 0),
  }
}

/** The change that takes this one back. */
export const undone = ({ id, texts, parts, stage }: PageChange): PageChange => ({
  id,
  texts: theWayBack(texts),
  ...(parts && { parts: parts.map(({ from, to, ...one }) => ({ ...one, from: to, to: from })).reverse() }),
  ...(stage && { stage: { from: stage.to, to: stage.from } }),
})
