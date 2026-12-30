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
import { hasOtherCapitals, inTheCapitalsOf } from './capitals'
import { closedPiles, countedOf, pilesOf } from './count'
import { applyTextEdits, type TextEdit } from './textEdits'
import { formAfter, inTheDigitsOf, isSameNoun, nounAfter, nounFor, nounOf, numberIn, spelledOut, type NounAfter, type Spelled } from './countedNouns'
import type { MaterialItem, Section, StudioDocument } from './document'
import { updateSection } from './document'
import { editInPlace, exactQuotesIn, isQuoted, writtenAfter } from './editsInPlace'
import { westernDigits } from './numerals'
import { isOnlyItsKind, rowSlotOf, unitsOf } from './numberedRows'
import { linesIn } from './lineTakes'
import { isToldKey } from './pins'
import { carryIgnored, ignoredIn } from './ignoredPlaces'
import { step, textAt, withText, pathKey, type Path } from './textPaths'
import { dropUsual, holdUsual, sameUsual, untilsOf, usualAt, type HeldUsual, type Until } from './lastDay'
import { findSearchSpans } from './searchNormalization'
import type { Format } from './types'

/** What a text is, on its page. The studio has the words for each. */
export type TextKind =
  | 'title' | 'place' | 'heading' | 'words' | 'take' | 'handoffNote' | 'meaning' | 'mustSay' | 'soundCue'
  | 'titleOption' | 'thumbnailText' | 'description' | 'tags' | 'pinnedComment' | 'chapter' | 'sponsor'
  | 'shot' | 'onScreen' | 'quoteCard' | 'short' | 'teaser'
  | 'translation' | 'translationNote'
  | 'pile' | 'example'
  | 'comment' | 'material' | 'cut' | 'brief' | 'fact' | 'usual'

export interface Text {
  kind: TextKind
  path: Path
  text: string
  sectionId?: string
  /** The language of a translation, the person of a comment, the title of a material or a cut, the name of a fact, the pile of an example. */
  of?: string
  /** The last day of the words that stand in the place of these usual ones (`lastDay.ts`). */
  ends?: string
  /** Found, and never replaced. */
  fixed?: true
}

/** A page of the project, or its Brief. */
export interface Searched {
  id: string
  texts: readonly Text[]
  /** The page, where it is one. */
  doc?: StudioDocument
  /** What the writer said stands as it is, where the page itself is not at hand. */
  ignored?: StudioDocument['dismissedFindings']
}

type Held = Record<string, unknown> | readonly unknown[] | undefined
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
  // The usual words that come back after their day are changed with the rest, or the old ones would.
  const untils = untilsOf(doc)
  function usualText({ all, ends, sectionId }: Until) {
    for (const { id, path } of all) add('usual', path[0] === 'sections' && path[2] === 'body' ? [...path.slice(0, 2), `usual:${id}`, 'words'] : ['usual', { id }, 'words'], { ends, ...(sectionId !== undefined && { sectionId }) })
  }
  for (const section of doc.sections) {
    const at = ['sections', { id: section.id }] as const
    const more = { sectionId: section.id }
    add('heading', [...at, 'title'], more)
    add('words', [...at, 'body'], more)
    for (const id of untold(section)) add('take', [...at, `take:${id}`, 'words'], { ...more, fixed: true })
    // The words a take had on the night it was told, which may be nowhere else now.
    for (const key of Object.keys(section)) if (isToldKey(key)) add('take', [...at, key, 'words'], { ...more, fixed: true })
    for (const note of ['meaning', 'handoffNote', 'mustSay', 'soundCue'] as const) add(note, [...at, note], more)
    for (const until of untils.filter(({ sectionId }) => sectionId === section.id)) usualText(until)
    for (const [, comment] of comments.filter(([sectionId]) => sectionId === section.id)) commentTexts(comment.id, more)
  }
  for (const until of untils.filter(({ sectionId }) => sectionId === undefined)) usualText(until)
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
  // What was counted is other people's words, and stays as they wrote it (ADR 0261), as the name does of a
  // pile that has been counted again.
  const closed = closedPiles(pilesOf(doc))
  for (const { id } of doc.piles ?? []) add('pile', ['piles', { id }, 'name'], closed.has(id) ? { fixed: true } : {})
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
  westernDigits(text.normalize('NFC').toLowerCase())
    .replace(/[\p{M}\p{Bidi_Control}ـ]/gu, '')
    .replace(/[آأإٱ]/g, 'ا')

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
  /** The same words in other capitals than they were typed in, where some place has those (`capitals.ts`). */
  otherCapitals?: true
  /** Its page is marked Final. */
  final?: true
  /** These are another's words, letter for letter (ADR 0257 VD-5). */
  quoted?: true
  /** The writer said of these words that they stand as they are (`ignoredPlaces.ts`). */
  ignored?: true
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
    const ignored = ignoredIn(page.doc?.dismissedFindings, text)
    const here: Place[] = []
    const key = `${page.id} ${pathKey(text.path)}`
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
          if (ignored.some((one) => one.start < place.end && place.start < one.end)) place.ignored = true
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

/** The places that have the words in other capitals say so, once some place has them as they were typed: words
 *  typed all small are looked for in any. */
export function withCapitals(places: readonly Place[], { query, number }: Finder): Place[] {
  if (number !== null || query.toLowerCase() === query.toUpperCase()) return [...places]
  const same = (place: Place) => place.restsOn !== undefined || !hasOtherCapitals(place.found, query)
  if (!places.some((place) => canReplace(place) && same(place))) return [...places]
  return places.map((place) => (same(place) ? place : { ...place, otherCapitals: true }))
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
  if (!to) return spelled ? '' : inTheCapitalsOf(found, finder.query, inTheDigitsOf(found, typed)) + rest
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
  return words === '' && (place.spelled || own !== undefined) ? null : writtenAfter(place.line.slice(0, place.at), words)
}

/** What is said of a place's new words: they stand until this day, over the words that were there or over
 *  these (`lastDay.ts`). */
export interface UntilDay {
  id: string
  at: string
  ends: string
  words?: string
}
/** One edit of a place; the first of them carries what is said of the place. */
export interface PlaceEdit extends TextEdit {
  until?: UntilDay
  /** The words held here go, or come, with this edit, by the id of what is held (`UsualChange.of`). */
  of?: string
}

/** Words changed in one text, and the text before and after, so the same can be done again or taken back. */
export interface TextChange {
  kind: TextKind
  path: Path
  sectionId?: string
  before: string
  /** The edits of each place, which are made together or not at all. */
  places: readonly (readonly PlaceEdit[])[]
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

/** The ticked places as changes, a text at a time; `until` says which of the new words stand until a day. */
export function changesAt(places: readonly Place[], put: (place: Place) => string | null, until?: (place: Place) => UntilDay | undefined): TextChange[] {
  const changes = new Map<Text, TextChange & { places: PlaceEdit[][] }>()
  for (const place of places) {
    const replacement = put(place)
    if (replacement === null || replacement === stretch(place)) continue
    const { text } = place
    const change = changes.get(text) ?? { kind: text.kind, path: text.path, before: text.text, places: [], ...(text.sectionId && { sectionId: text.sectionId }) }
    const [first, ...rest] = editsAt(place, replacement)
    const said = until?.(place)
    change.places.push([{ ...first!, ...(said && { until: said }) }, ...rest])
    changes.set(text, change)
  }
  return [...changes.values()]
}

/** The same places in the words as they are now, without those whose words changed since. */
function stillThere({ before, places }: TextChange, now: string): PlaceEdit[][] {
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
  /** What is held until a day because of it (`lastDay.ts`), and what was before. */
  usual: UsualChange[]
}

/** Usual words held on a place, changed or let go. `of` ties it to the edit that puts or takes the words. */
export interface UsualChange {
  id: string
  of?: string
  from?: HeldUsual
  to?: HeldUsual
}

/** Where a place of the text before stands in the text after. */
const moved = (edits: readonly TextEdit[], at: number, isEnd: boolean): number =>
  edits.reduce((sum, { start, end, replacement }) => ((isEnd ? start < at : end <= at) ? sum + replacement.length - (end - start) : sum), at)

/** The words of a stretch as they are when no day holds them: those that stand until a day give way to the
 *  usual ones. The stretch takes in the whole of each such place it touches. */
export function usualOver(text: string, untils: readonly Until[], start: number, end: number): { start: number; end: number; words: string; over: Until[] } {
  const over = untils.filter((until) => !until.gone && until.start < end && start < until.end).sort((a, b) => a.start - b.start)
  const [from, to] = [Math.min(start, ...over.map((until) => until.start)), Math.max(end, ...over.map((until) => until.end))]
  let [words, at] = ['', from]
  for (const until of over) {
    words += text.slice(at, Math.max(at, until.start)) + until.words
    at = Math.max(at, until.end)
  }
  return { start: from, end: to, words: words + text.slice(at, to), over }
}

/** What these edits do to the usual words held on their text, and the edits as they were done. */
function usualAfter(now: string, after: string, path: Path, untils: readonly Until[], places: readonly (readonly PlaceEdit[])[]): { usual: UsualChange[]; places: PlaceEdit[][] } {
  const edits = places.flat()
  const usual: UsualChange[] = []
  const taken = new Set<Until>()
  const done = places.map((place): PlaceEdit[] => {
    const { until: said, ...first } = place[0]!
    if (!said) return [...place]
    const { start, end, words, over } = usualOver(now, untils.filter((until) => !taken.has(until)), first.start, place.at(-1)!.end)
    over.forEach((until) => taken.add(until))
    const was = over.flatMap(({ all }) => all)
    const id = was[0]?.id ?? said.id
    const to = usualAt(after, path, moved(edits, start, false), moved(edits, end, true), { id, words: said.words ?? words, at: said.at, ends: said.ends })
    if (!to) return [first, ...place.slice(1)]
    usual.push({ id, of: id, to, ...(was[0] && { from: was[0] }) }, ...was.slice(1).map((from) => ({ id: from.id, of: id, from })))
    return [{ ...first, of: id }, ...place.slice(1)]
  })
  for (const until of untils) {
    if (taken.has(until) || until.gone || until.changed || until.all.length > 1) continue
    const here = edits.filter(({ start, end }) => start < until.end && until.start < end)
    // Words put in it by an act on the project are the ones that stand there now; an edit over its edge is
    // the writer's own business, and is asked about on the day.
    if (here.some(({ start, end }) => start < until.start || end > until.end)) continue
    const [start, end] = [moved(edits, until.start, false), moved(edits, until.end, true)]
    if (here.length === 0 && (path[2] === 'body' || start === until.start)) continue
    const from = until.all[0]!
    const to = usualAt(after, path, start, end, { id: from.id, words: from.words, at: from.at, ends: from.ends })
    if (to) usual.push({ id: from.id, from, to })
  }
  return { usual, places: done }
}

const withUsual = <T extends object>(held: T, changes: readonly UsualChange[]): T => {
  if (changes.length === 0) return held
  let next = dropUsual(held as unknown as StudioDocument, new Set(changes.flatMap(({ id, from }) => (from ? [id] : []))))
  for (const { to } of changes) if (to) next = holdUsual(next, to)
  return next as unknown as T
}

/** The changes made in a page, or in the Brief. A page's words go through the one funnel, so formatting, comments and links hold.
 *  `apart` are the usual words somebody else sees to. */
export function makeChanges<T extends object>(held: T, changes: readonly TextChange[], apart: ReadonlySet<string> = new Set()): Changed<T> {
  let next: object = held
  const done: TextChange[] = []
  const usual: UsualChange[] = []
  let missed = 0
  const closed = changes.some(({ kind }) => kind === 'pile') ? closedPiles(pilesOf(held)) : null
  for (const change of changes) {
    const now = textAt(next, change.path)
    const [, one] = change.path
    // A pile counted again since the list of places was made, or since the act that is taken back.
    const places = now === undefined || (closed && typeof one === 'object' && closed.has(one.id)) ? [] : stillThere(change, now)
    missed += change.places.length - places.length
    if (now === undefined || places.length === 0) continue
    const edits = places.flat()
    const after = applyTextEdits(now, edits)
    const key = pathKey(change.path)
    const untils = 'sections' in next ? untilsOf(next as StudioDocument).filter(({ path, all }) => pathKey(path) === key && !all.some(({ id }) => apart.has(id))) : []
    const days = usualAfter(now, after, change.path, untils, places)
    if (change.kind === 'words') next = editInPlace(next as StudioDocument, change.sectionId!, edits)
    else if (change.kind === 'heading') next = updateSection(next as StudioDocument, change.sectionId!, { title: after })
    else next = withText(next, change.path, after)
    next = withUsual(next, days.usual)
    usual.push(...days.usual)
    done.push({ ...change, before: now, places: days.places })
  }
  return { held: next as T, done, missed, usual }
}

/** The changes that take these back. */
export const theWayBack = (changes: readonly TextChange[]): TextChange[] =>
  changes.map((change) => {
    let by = 0
    const places = change.places.map((edits) =>
      edits.map(({ start, end, replacement, of }): PlaceEdit => {
        const back = { start: start + by, end: start + by + replacement.length, replacement: change.before.slice(start, end), ...(of !== undefined && { of }) }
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
 *  their words, the usual words held on them until a day, or the stage it is at.
 *  It holds what was there and what goes there, so the same act can be taken back and made again. */
export interface PageChange {
  /** The page's id, or `BRIEF`. */
  id: string
  texts: readonly TextChange[]
  parts?: readonly PartChange[]
  usual?: readonly UsualChange[]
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

/** The usual words this change is about that are still as it was made for, and the texts without the words of
 *  the others: a place somebody changed since is left whole. */
function usualLeft(held: object, { texts, usual = [] }: PageChange): { texts: readonly TextChange[]; usual: readonly UsualChange[]; missed: number } {
  if (usual.length === 0) return { texts, usual, missed: 0 }
  const now = new Map(untilsOf(held as StudioDocument).flatMap(({ all }) => all).map((one) => [one.id, one]))
  const tie = ({ of, id }: UsualChange) => of ?? id
  const stale = new Set(usual.filter(({ id, from }) => (from ? !now.has(id) || !sameUsual(now.get(id)!, from) : now.has(id))).map(tie))
  if (stale.size === 0) return { texts, usual, missed: 0 }
  return {
    texts: texts.map((text) => ({ ...text, places: text.places.filter(([first]) => first?.of === undefined || !stale.has(first.of)) })),
    usual: usual.filter((one) => !stale.has(tie(one))),
    missed: stale.size,
  }
}

/** The change made, as far as the page still is what it was made for; `done` is what was. */
export function changePage<T extends object>(held: T, change: PageChange): { held: T; done: PageChange; missed: number } {
  // What a part holds on its words is put on the words it was made for, and taken off again after they are back.
  const parts = change.parts && changeParts(held as unknown as StudioDocument, change.parts)
  const from = parts ? (parts.doc as unknown as T) : held
  const left = usualLeft(from, change)
  const { held: written, done, missed, usual: made } = makeChanges(from, left.texts, new Set(left.usual.map(({ id }) => id)))
  // What goes with an edit goes only where the edit was made.
  const landed = new Set(done.flatMap(({ places }) => places.flatMap(([first]) => first?.of ?? [])))
  const usual = left.usual.filter(({ of }) => of === undefined || landed.has(of))
  const next = withUsual(written, usual)
  const carried =
    'sections' in next
      ? (carryIgnored(
          next as unknown as StudioDocument,
          done.map(({ path, sectionId, before, places }) => ({ path, sectionId, before, after: applyTextEdits(before, places.flat()), edits: places.flat() })),
        ) as unknown as T)
      : next
  const { stage } = change
  const moves = stage && (next as { episodeStage?: string }).episodeStage === stage.from
  const { episodeStage: _was, ...rest } = carried as { episodeStage?: string }
  const all = [...usual, ...made]
  return {
    held: moves ? ({ ...rest, ...(stage.to !== undefined && { episodeStage: stage.to }) } as T) : carried,
    done: { id: change.id, texts: done, ...(parts && { parts: parts.done }), ...(all.length > 0 && { usual: all }), ...(moves && { stage }) },
    missed: missed + left.missed + (change.parts?.length ?? 0) - (parts?.done.length ?? 0),
  }
}

/** The change that takes this one back. */
export const undone = ({ id, texts, parts, usual, stage }: PageChange): PageChange => ({
  id,
  texts: theWayBack(texts),
  ...(parts && { parts: parts.map(({ from, to, ...one }) => ({ ...one, from: to, to: from })).reverse() }),
  ...(usual && { usual: usual.map(({ from, to, ...one }) => ({ ...one, ...(to && { from: to }), ...(from && { to: from }) })) }),
  ...(stage && { stage: { from: stage.to, to: stage.from } }),
})

/* ---- Words until a day ---------------------------------------------------------------------- */

const kindOf = ([list, , field]: Path): TextKind => (list === 'sections' ? (field === 'body' ? 'words' : 'heading') : 'title')

/** The usual words of these places put back, each in one stretch. One whose place is gone goes after the last
 *  of its part's words. A place that says them already only lets them go. */
export function puttingBack(page: StudioDocument, untils: readonly Until[]): PageChange {
  const texts = new Map<string, TextChange & { places: PlaceEdit[][] }>()
  const usual: UsualChange[] = []
  for (const { all, path, sectionId, start, end, stands, words, gone } of untils) {
    const before = textAt(page, path)!
    const tied = stands !== words || gone
    if (tied) {
      const key = pathKey(path)
      const change = texts.get(key) ?? { kind: kindOf(path), path, before, places: [], ...(sectionId !== undefined && { sectionId }) }
      change.places.push([{ start, end, replacement: gone && before.trim() ? `\n${words}` : words, of: all[0]!.id }])
      texts.set(key, change)
    }
    usual.push(...all.map((from) => ({ id: from.id, ...(tied && { of: all[0]!.id }), from })))
  }
  return { id: page.id, texts: [...texts.values()], usual }
}

/** What stands there now is right, and the usual words are let go. */
export const keepingAsItIs = (page: StudioDocument, untils: readonly Until[]): PageChange => ({ id: page.id, texts: [], usual: untils.flatMap(({ all }) => all.map((from) => ({ id: from.id, from }))) })

/** The same places until another day, or hour. */
export const untilAnother = (page: StudioDocument, untils: readonly Until[], ends: string): PageChange => ({
  id: page.id,
  texts: [],
  usual: untils.flatMap(({ all }) => all.map((from) => ({ id: from.id, from, to: { ...from, ends } }))),
})

/** One passage of a part: `now` stands there until the day, and `words` after it. */
export function passageUntil(page: StudioDocument, sectionId: string, at: { start: number; end: number }, said: { now: string } & Required<UntilDay>): PageChange {
  const path: Path = ['sections', { id: sectionId }, 'body']
  const before = textAt(page, path) ?? ''
  const { start, end, over } = usualOver(before, untilsOf(page).filter((one) => pathKey(one.path) === pathKey(path)), at.start, at.end)
  const { now, ...until } = said
  if (before.slice(start, end) !== now) return { id: page.id, texts: [{ kind: 'words', path, sectionId, before, places: [[{ start, end, replacement: now, until }]] }] }
  const was = over.flatMap(({ all }) => all)
  const to = usualAt(before, path, start, end, { ...until, id: was[0]?.id ?? until.id })
  return { id: page.id, texts: [], usual: to ? [{ id: to.id, to, ...(was[0] && { from: was[0] }) }, ...was.slice(1).map((from) => ({ id: from.id, from }))] : [] }
}
