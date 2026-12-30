/**
 * Katib core: EVERY PLACE A FACT STANDS (ADR 0259 point 5), found when it is looked at and stored
 * nowhere: where a page says it as it is now, where one still says it as it was, and the passages the
 * writer linked to it.
 *
 * ONE FACT IN MANY WRITINGS. A fact that begins with a number is that number of that thing, whichever
 * way it is written: «89 ريالًا», «٨٩ ريالا», "89 riyals", "SAR 89", «تسعة وثمانين ريالًا». So is the
 * number by itself where the thing is money, as a price list writes it: «بـ٨٩». Any other fact is its own
 * words, with their diacritics or without, after the letters Arabic joins to a word (و ف ب ل ك ال لل).
 *
 * WHAT IS NEVER TAKEN FOR IT: a number inside a longer one (890, 1,089, 89.5), a date or a ratio, a
 * number of something else (89 cups), a numbered page or slide, and words inside a longer word. A number
 * of anything but money that goes on ("30 days to change your mind") is looked for whole: 30 days
 * are a good many things.
 *
 * TWO FACTS AT ONE PLACE: the one that says more of the words there has it. Words the writer linked to one of
 * them are that one's. Words that went out before one of them said this are not its. Where neither tells them
 * apart both have it. How a fact is said now has a place before how it was.
 *
 * Pure. Fetched where a fact is shown (ADR 0129).
 */
import { inTheCapitalsOf } from './capitals'
import { inTheDigitsOf, nounAfter, nounOf, numberIn, spelledOut, type NounAfter, type Spelled } from './countedNouns'
import type { StudioDocument } from './document'
import { exactQuotesIn, isQuoted, writtenAfter } from './editsInPlace'
import { isIgnored } from './ignoredPlaces'
import { foldDigitsToWestern, westernDigits } from './numerals'
import { languageOfWords } from './passageLanguage'
import { earlierOf, FACT_LANGUAGES, factLinksOf, wordingOf, wordingsOf, type Fact, type FactLanguage, type FactLink, type HeldWording } from './projectFacts'
import { becomes, canReplace, changesAt, finderFor, searchedPage, type Place, type Searched, type TextChange, type TextKind } from './projectPlaces'
import { stripArabicDiacritics } from './arabicText'
import { findSearchSpans } from './searchNormalization'

/* ---- What a number counts ----------------------------------------------------------------------- */

/** A thing by its names in both languages; the first of them are money. */
const UNITS = [
  'ريال ر.س رس ﷼ ⃁ riyal riyals rial rials sar sr',
  'درهم د.إ دإ dirham dirhams aed dh dhs',
  'دينار د.ك دك dinar dinars kwd bhd jod',
  'جنيه ج.م جم £ pound pounds egp gbp',
  'دولار $ dollar dollars usd us$',
  'يورو € euro euros eur',
  'ليرة lira liras try',
  '% ٪ percent',
  'يوم day days',
  'أسبوع week weeks',
  'شهر month months',
  'سنة عام year years',
  'ساعة hour hours',
  'دقيقة minute minutes',
  'كوب فنجان cup cups',
  'كيلو كيلوغرام كيلوجرام kilo kilos kg',
  'غرام جرام gram grams g',
  'شخص person people',
]
const MONEY = 7
const plain = (word: string): string => stripArabicDiacritics(word).replace(/[أإآ]/g, 'ا').replace(/\.$/, '').toLowerCase()
const UNIT_OF = new Map(UNITS.flatMap((names, unit) => names.split(' ').map((name) => [plain(name), unit] as const)))
/** The thing a word names: one of the list by its place there, any other by its own letters. */
export type Unit = number | string
const unitOf = (word: string): Unit => {
  const one = plain(word)
  return UNIT_OF.get(one) ?? UNIT_OF.get(plain(nounOf(word)?.one ?? '')) ?? one.replace(/(?<=\p{Script=Latin}{2})(?:es|s)$/u, '').replace(/(?<=\p{Script=Arabic}{3})ا$/u, '')
}
export const isMoney = (unit: Unit | null): boolean => typeof unit === 'number' && unit < MONEY

const D = '0-9\\u0660-\\u0669\\u06f0-\\u06f9'
const GAP = '[\\s\\u00a0\\u202f]*'
/** A number by itself: no part of a longer one, a date or a range. */
const NUMBERS = new RegExp(`(?<![${D}]|[${D}][.,٫٬:/\\-–])(?:[${D}]{1,3}(?:[,٬][${D}]{3})+|[${D}]+)(?:[.٫][${D}]+)?(?![${D}]|[.,٫٬:/\\-–][${D}])`, 'gu')
const COIN_BEFORE = new RegExp(`(?:^|[^\\p{L}\\p{N}])(SAR|SR|AED|DHS?|KWD|BHD|JOD|EGP|GBP|USD|US\\$|EUR|TRY|[$€£﷼\\u20c1])${GAP}$`, 'iu')
/** What may stand against a number: a letter Arabic joins to it, with or without its line. */
const JOINED = /(?:^|[^\p{L}\p{M}\p{N}])[وفبلك]{0,2}ـ?$/u
const NUMBERED = /(?:^|[^\p{L}])(?:page|slide|no\.?|number|week|day|route|item|step|chapter|#|و?(?:ال)?(?:رقم|صفحة|شريحة|أسبوع|اسبوع|يوم|منشور|خطوة|فصل))\s*$/iu
const SHORT_COIN = new RegExp(`^${GAP}(ر\\.? ?س|د\\.? ?إ|د\\.? ?ك|ج\\.? ?م|[%٪$€£﷼\\u20c1])(?![\\p{L}\\p{M}])\\.?`, 'u')
const OF_A_PLACE = '(?:(?:Saudi|Emirati|Qatari|Omani|Kuwaiti|Bahraini|Egyptian|Jordanian|American|US|U\\.S\\.)\\s+)?'
const LATIN_AFTER = new RegExp(`^(?:[\\s\\u00a0\\u202f]+|-)?${OF_A_PLACE}([\\p{Script=Latin}][\\p{Script=Latin}\\p{M}']*)`, 'iu')
/** Words after a number that it does not count. */
const NOT_A_THING = /^(?:an?|per|only|now|and|or|for|in|instead|the|to|from|with|without|each|every|monthly|weekly|yearly|today|this|until|till|all|total|flat|is|was|if|when|while|at|on|by|of|plus|but|not|just|so|then|that|شهريا|سنويا|يوميا|اسبوعيا|بدل|بدلا|الان|هذا|هذه|ثابت|ثابتة|نقدا|كامل|كاملة|و?حتى|لا|بلا|بدون|ل|ب|ف|و)$/iu

export interface Counted {
  value: number
  unit: Unit | null
  /** Where the number is, with the noun after it, and from where with what is written before it. */
  start: number
  end: number
  from: number
  /** The number itself. */
  found: string
  noun?: NounAfter
}
const valueOf = (digits: string): number => Number(foldDigitsToWestern(digits).replace(/,/g, ''))

/** What stands right after a number: the thing it counts, or null where it counts none that is written. */
function counted(after: string): { unit: Unit | null; length: number; noun?: NounAfter } {
  const short = SHORT_COIN.exec(after)
  if (short) return { unit: unitOf(short[1]!.replace(/ /g, '')), length: short[0].replace(/\.$/, (dot) => (/\p{Script=Arabic}\.\p{Script=Arabic}\.$/u.test(short[0]) ? dot : '')).length }
  const noun = nounAfter(after)
  if (noun) return NOT_A_THING.test(plain(noun.noun)) ? { unit: null, length: 0 } : { unit: unitOf(noun.noun), length: noun.length, noun }
  const latin = LATIN_AFTER.exec(after)
  return latin && !NOT_A_THING.test(latin[1]!) ? { unit: unitOf(latin[1]!), length: latin[0].length } : { unit: null, length: 0 }
}

/** Every number of a line that stands by itself, with what it counts. */
export function numbersIn(line: string): Counted[] {
  const all: Counted[] = []
  for (const match of line.matchAll(NUMBERS)) {
    const [found] = match
    const before = line.slice(0, match.index)
    const coin = COIN_BEFORE.exec(before)
    if (!coin && (/[#_]$|\p{L}[-–]$/u.test(before) || (/[\p{L}\p{M}ـ]$/u.test(before) && !JOINED.test(before)))) continue
    const after = line.slice(match.index + found.length)
    const it = coin ? { unit: unitOf(coin[1]!), length: 0 } : counted(after)
    if (!coin && it.unit === null && NUMBERED.test(before)) continue
    all.push({ value: valueOf(found), unit: it.unit, start: match.index, end: match.index + found.length + it.length, from: coin ? match.index - coin[0].length + coin[0].search(/[\p{L}$€£﷼\u20c1]/u) : match.index, found, ...('noun' in it && it.noun && { noun: it.noun }) })
  }
  return all
}

/* ---- How each fact is looked for ------------------------------------------------------------------- */

interface Reading {
  fact: Fact
  wording: HeldWording
  now: boolean
  /** The number it begins with. */
  quantity: { value: number; unit: Unit | null; /** It may stand without the words after it. */ alone: boolean; tail: string; /** The number in words. */ spelled: readonly { spelled: Spelled; folded: string }[] } | null
  /** The words themselves, where they are more than a number and its thing. */
  words: readonly { words: string; folded: string }[]
}

/** As it is compared: without its marks, in one alef, one set of digits and small letters. */
export const fold = (text: string): string => westernDigits(plain(text.normalize('NFC')).replace(/[\p{M}\p{Bidi_Control}ـ]/gu, ''))

/** The number these words begin with and what it counts, with the words after it; null where they begin with none. */
export const quantityOf = (words: string) => {
  const first = numbersIn(words)[0]
  return first?.from === 0 ? { ...first, tail: words.slice(first.end).trim() } : null
}

/** The number these words begin with, as it is written there; '' where they begin with none. */
export const numberOf = (words: string): string => quantityOf(words)?.found ?? ''

/** The words themselves, and «للعرض» for «العرض». */
const written = (words: string): string[] => (/^ال/u.test(words) ? [words, `لل${words.slice(2)}`] : [words])

const readings = new WeakMap<Fact, Reading[]>()
/** Each way a fact is said and was said, as it is looked for. Made once for as long as it stays the same. */
function readingsOf(fact: Fact): Reading[] {
  let held = readings.get(fact)
  if (held) return held
  const wordings = [...wordingsOf(fact).filter(({ now, words }) => now && words), ...earlierOf(fact)]
  const quantities = wordings.map(({ words }) => quantityOf(words))
  // «89» beside "89 riyals" is of riyals too.
  const unit = quantities.find((one) => one && one.unit !== null)?.unit ?? null
  held = wordings.map((wording, index) => {
    const one = quantities[index]
    const its = one ? (one.unit ?? unit) : null
    return { fact, wording, now: wording.now, quantity: one ? { value: one.value, unit: its, alone: one.tail === '' || isMoney(its), tail: one.tail, spelled: Number.isInteger(one.value) && its !== null ? spelledOut(one.value).map((spelled) => ({ spelled, folded: fold(spelled.words) })) : [] } : null, words: one?.tail === '' ? [] : written(wording.words).map((words) => ({ words, folded: fold(words) })) }
  })
  readings.set(fact, held)
  return held
}

export interface FactPlace extends Place {
  fact: Fact
  /** Which of its wordings is said here; null at a passage linked to it. */
  wording: HeldWording | null
  /** It is said here as it was. At a linked passage: the fact changed since it was last found right. */
  old: boolean
  /** What the line shows of it, where in the line. */
  shown: { at: number; end: number }
  language: FactLanguage
  /** All of the wording is here, and what it says beside the number changed. */
  whole: boolean
  /** The passage the writer linked, by its pin. */
  link?: string
}

const NOT_SAID: ReadonlySet<TextKind> = new Set<TextKind>(['fact', 'comment', 'material', 'cut', 'take', 'example', 'pile'])
const LETTER = /[\p{L}\p{M}\p{N}]/u
const BEFORE_WORDS = /(?:^|[^\p{L}\p{M}\p{N}])(?:[وفبلك]{0,2}ـ?|[وف]?[بك]?ال|[وف]?لل)$/u

/** When what it says was last another thing; '' where it never was. */
export const changedAt = (fact: Fact): string => earlierOf(fact).reduce((last, { until }) => (until && until > last ? until : last), '')

type Here = Omit<FactPlace, 'id' | 'pageId' | 'text' | 'line' | 'quoted'>

/** Those of these that some text may hold: what is read before it is read letter by letter. */
function mayStandIn(looked: readonly Reading[], folded: string, numbers: readonly Counted[]): Reading[] {
  const values = new Set(numbers.map(({ value }) => value))
  return looked.filter(({ quantity, words }) => (quantity?.alone && (values.has(quantity.value) || quantity.spelled.some((one) => folded.includes(one.folded)))) || words.some((one) => folded.includes(one.folded)))
}

function inLine(line: string, all: readonly Reading[]): Here[] {
  const found: Here[] = []
  const folded = fold(line)
  const numbers = /[0-9]/.test(folded) ? numbersIn(line) : []
  for (const { fact, wording, now, quantity, words } of mayStandIn(all, folded, numbers)) {
    const own = { fact, wording, old: !now }
    const languageHere = (words: string): FactLanguage => languageOfWords(words) ?? languageOfWords(wording.words) ?? languageOfWords(line) ?? wording.language
    if (quantity?.alone) {
      const isIt = (unit: Unit | null) => (unit === null ? quantity.unit === null || isMoney(quantity.unit) : quantity.unit === null || unit === quantity.unit)
      for (const one of numbers) {
        if (one.value !== quantity.value || !isIt(one.unit)) continue
        found.push({ ...own, start: one.start, end: one.noun ? one.end : one.start + one.found.length, found: one.found, at: one.start, ...(one.noun && { noun: one.noun }), shown: { at: one.from, end: one.end }, language: languageHere(line.slice(one.from, one.end)), whole: false })
      }
      // In words only with what it counts: «ثلاثة» alone is in a good many sentences.
      for (const { spelled, folded: wanted } of quantity.spelled) {
        if (!folded.includes(wanted)) continue
        for (const span of findSearchSpans(line, spelled.words)) {
          if (LETTER.test(line.charAt(span.end)) || !JOINED.test(line.slice(0, span.start)) || found.some((other) => other.fact === fact && other.shown.at < span.end && span.start < other.shown.end)) continue
          const it = counted(line.slice(span.end))
          if (it.unit !== quantity.unit) continue
          found.push({ ...own, start: span.start, end: it.noun ? span.end + it.length : span.end, found: line.slice(span.start, span.end), at: span.start, ...(it.noun && { noun: it.noun }), spelled, shown: { at: span.start, end: span.end + it.length }, language: languageHere(line.slice(span.start, span.end)), whole: false })
        }
      }
    }
    for (const { words: its, folded: wanted } of words) {
      if (!folded.includes(wanted)) continue
      for (const { start, end } of findSearchSpans(line, its)) {
        if (LETTER.test(line.charAt(end)) || (LETTER.test(line.charAt(start)) && !BEFORE_WORDS.test(line.slice(0, start)))) continue
        found.push({ ...own, start, end, found: line.slice(start, end), at: start, shown: { at: start, end }, language: languageHere(line.slice(start, end)), whole: true })
      }
    }
  }
  // The one that says more has the place; how a fact is said now before how it was.
  const length = ({ shown }: Here) => shown.end - shown.at
  const kept: Here[] = []
  for (const one of found.sort((a, b) => length(b) - length(a) || Number(a.old) - Number(b.old))) {
    const over = kept.filter(({ shown }) => shown.at < one.shown.end && one.shown.at < shown.end)
    if (over.every((other) => other.fact !== one.fact && other.shown.at === one.shown.at && other.shown.end === one.shown.end)) kept.push(one)
  }
  return kept
}

/** The words a place shows, in its text: what an Ignore on it is about. */
export const shownAt = ({ text, start, at, shown }: FactPlace) => ({ text, start: start + shown.at - at, end: start + shown.end - at })

/** When a fact was first said in this number, or in these words. */
function saidFrom(fact: Fact, { words }: HeldWording): string {
  const value = quantityOf(words)?.value
  const times = wordingsOf(fact).flatMap((one) => (one.words === words || (value !== undefined && quantityOf(one.words)?.value === value) ? [one.at] : []))
  return times.sort()[0]!
}

/** Two facts in the same words of a line: the one the writer linked them to has them, or else those that said
 *  this by the time the words went out, where some did. */
function keepOne(here: FactPlace[], links: readonly FactLink[], before?: (moment: string) => boolean): FactPlace[] {
  if (here.length === 0 || (links.length === 0 && !before)) return here
  const isLinked = (one: FactPlace) => links.some((link) => link.fact === one.fact.id && link.start < one.end && one.start < link.end)
  const notYet = (one: FactPlace) => before !== undefined && one.wording !== null && !before(saidFrom(one.fact, one.wording))
  return here.filter((one) => {
    if (isLinked(one)) return true
    // A longer passage may say another fact beside the one it is linked to.
    const { start, end } = shownAt(one)
    if (links.some((link) => start <= link.start && link.end <= end)) return false
    const others = here.filter((other) => other.fact !== one.fact && one.start < other.end && other.start < one.end)
    return !others.some(isLinked) && !(notYet(one) && others.some((other) => !notYet(other)))
  })
}

/** Every place of these facts on one page, or in the Brief, in the order it is read. `before` says of a moment
 *  that the words had not gone out by then, for words that have (`goneOut.ts`). */
export function findFacts(page: Searched, facts: readonly Fact[], before?: (moment: string) => boolean): FactPlace[] {
  const ignored = page.ignored ?? page.doc?.dismissedFindings
  const looked = facts.flatMap(readingsOf)
  const byId = new Map(facts.map((fact) => [fact.id, fact]))
  const places: FactPlace[] = []
  for (const text of page.texts) {
    if (NOT_SAID.has(text.kind)) continue
    const section = text.kind === 'words' ? page.doc?.sections.find(({ id }) => id === text.sectionId) : undefined
    const quotes = section ? exactQuotesIn(page.doc!, section.id) : []
    const links = section ? factLinksOf(section).filter((link) => byId.has(link.fact)) : []
    const key = `${page.id} ${text.path.map((part) => (typeof part === 'string' ? part : part.id)).join('.')}`
    let from = 0
    const likely = mayStandIn(looked, fold(text.text), numbersIn(text.text))
    if (likely.length === 0 && links.length === 0) continue
    for (const line of text.text.split('\n')) {
      const start = from
      const found = inLine(line, likely).map((one): FactPlace => ({ ...one, id: '', pageId: page.id, text, line, start: start + one.start, end: start + one.end, ...(isQuoted(quotes, start + one.start, start + one.end) && { quoted: true as const }) }))
      from += line.length + 1
      const here = keepOne(found, links, before)
      for (const link of links) {
        const fact = byId.get(link.fact)
        if (!fact || link.start < start || link.start > start + line.length || here.some((place) => place.fact === fact && place.start < link.end && link.start < place.end)) continue
        const at = link.start - start
        const end = Math.min(link.end - start, line.length)
        here.push({ id: '', pageId: page.id, text, line, start: link.start, end: link.end, found: line.slice(at, end), at, shown: { at, end }, fact, wording: null, old: link.at < changedAt(fact), language: languageOfWords(link.quote) ?? 'en', whole: false, link: link.id, restsOn: '' })
      }
      places.push(...here.sort((a, b) => a.start - b.start))
    }
    places.forEach((place) => {
      if (place.id) return
      place.id = `${key} ${place.start} ${place.fact.id}`
      if (isIgnored(ignored, place.fact.id, shownAt(place))) place.ignored = true
    })
  }
  return places
}

const held = new WeakMap<StudioDocument, { facts: readonly Fact[]; places: FactPlace[] }>()
/** The same of a page, made once for as long as the page and the facts stay the same. */
export function factsOnPage(doc: StudioDocument, facts: readonly Fact[], before?: (moment: string) => boolean): FactPlace[] {
  const was = held.get(doc)
  if (was?.facts === facts) return was.places
  const places = facts.length === 0 ? [] : findFacts(searchedPage(doc), facts, before)
  held.set(doc, { facts, places })
  return places
}

/* ---- What is put there --------------------------------------------------------------------------- */

/** What is put there, and over which stretch of the line; null where only the writer can say, or may. */
export function putHere(place: FactPlace): { at: number; end: number; words: string } | null {
  const { fact, wording, old, found, language, whole, spelled, noun, shown } = place
  if (!old || !wording || !canReplace(place)) return null
  const own = wordingOf(fact, language)
  const now = own || (FACT_LANGUAGES.map((one) => wordingOf(fact, one)).find((words) => quantityOf(words)) ?? '')
  if (now === '') return null
  const over = (words: string) => ({ ...shown, words: writtenAfter(place.line.slice(0, shown.at), inTheDigitsOf(place.line.slice(shown.at, shown.end), words)) })
  const [was, is] = [quantityOf(wording.words), quantityOf(now)]
  if (whole) {
    if (!own) return null
    const said = found.startsWith('لل') && !wording.words.startsWith('لل') ? (now.startsWith('ال') ? `لل${now.slice(2)}` : `ل${now}`) : now
    const words = inTheCapitalsOf(found, wording.words, said)
    return over(/^\p{Lu}/u.test(found) ? words.charAt(0).toLocaleUpperCase('en') + words.slice(1) : words)
  }
  if (!was) return null
  if (!is) return own ? over(now) : null
  const same = is.unit === null || (was.unit ?? is.unit) === is.unit
  if (!same || (!noun && language === 'en' && (was.value === 1) !== (is.value === 1))) return own ? over(now.slice(is.from, is.end)) : null
  const [at, end] = [place.at, place.at + place.end - place.start]
  const digits = now.slice(is.start, is.start + is.found.length)
  if (!spelled && (!numberIn(found) || !Number.isInteger(is.value))) return { at, end, words: inTheDigitsOf(found, digits) + place.line.slice(at + found.length, end) }
  const words = becomes(place, finderFor(String(was.value))!, String(is.value))
  return words === '' ? null : { at, end, words }
}

/** What a place says once it says the fact as it is now. */
export const saysNow = (place: FactPlace): string | null => {
  const put = putHere(place)
  return put && place.line.slice(0, put.at) + put.words + place.line.slice(put.end)
}
export const canSayNow = (place: FactPlace): boolean => putHere(place) !== null

/** These places as changes of their page's texts (`projectPlaces.ts`), each to what it says now. */
export function factChanges(places: readonly FactPlace[]): TextChange[] {
  const words = new Map<Place, string>()
  for (const place of places) {
    const put = putHere(place)
    if (!put) continue
    // The number and its noun go in as one stretch or as two (`editsAt`).
    if (put.at === place.at && put.end === place.at + place.end - place.start) words.set(place, put.words)
    else {
      const { noun: _noun, ...rest } = place
      words.set({ ...rest, at: put.at, start: place.start + put.at - place.at, end: place.start + put.end - place.at, found: place.line.slice(put.at, put.end) }, put.words)
    }
  }
  return changesAt([...words.keys()], (place) => words.get(place) ?? null)
}
