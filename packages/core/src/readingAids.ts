/**
 * Katib core: how the pronunciation guide's words are said, found where they are written
 * (ADR 0257 VD-11, FR-U248). The prompter shows it and Read Aloud says it; the text is never
 * changed, and nothing is guessed: every mark here is one the writer typed.
 *
 * A VOCALISED FORM is a respelling with the term's own letters and Arabic marks on them. Only that
 * is drawn over the word. A respelling in other letters is for the voice, W3C PLS's `alias`.
 *
 * WHERE A TERM STANDS: whole words, letter for letter, the longest term first. و ف ب ك ل and ال
 * joined to its front stay as they are written, and لل is ل with an article that lost its alef.
 * A word that only looks like a term with a letter joined to it («وسام», for و and «سام») is left
 * alone. Three things tell it: the word list, the project's other names, and the length, since a
 * short term behind one letter is another word too often («كريم» for ك and «ريم»): three letters
 * or fewer take ال and what stands before it, and no letter alone (ADR 0257 has the measure).
 *
 * THE WRITER'S OWN MARKS on the page are another reading wherever they and the guide's do not
 * agree («كَتَبَ», «كُتُب»), so such a word stays as written. The last letter is the sentence's: a
 * case ending written there stands.
 *
 * Fetched with the Teleprompter or Read Aloud, never at the start (ADR 0129). Pure.
 */
import type { ArabicStemLexicon } from './arabicSpelling'
import { arabicTokenKey, isArabicDiacritic, TATWEEL } from './arabicText'
import type { PronunciationTerm } from './documentDeliverables'
import type { PassageLanguage } from './passageLanguage'
import { ARABIC_SCRIPT, BIDI_CONTROL } from './searchNormalization'
import type { SpokenAs } from './spokenText'

const SHADDA = '\u0651'
const WORD_LETTER = /[\p{L}\p{M}\p{N}_]/u
/** What Arabic writes joined to the front of a word; the س of a verb is never one of them. */
const ATTACHED = /^[وف]?(?:لل|[بكل]?(?:ال)?)$/u
/**
 * What is written onto a word's end: the pronouns, which make «كلها» a word of «كل» and not ك with
 * «لها», and ا, ات and ة, which make «فعليا» one of «فعلي» and not ف with «عليا».
 */
const ENDING = /(?:ها|هم|هن|كم|كن|نا|ه|ات|ا|ة)$/u
/** The words a name of two words opens with, which no letter in front turns into another name. */
const OPENS_A_NAME = /^(?:أم|أبو|أبا|أبي|آل|ابن|بنت|عبد|ذو) /u

interface Letter {
  letter: string
  /** Its Arabic marks, in the order they were typed. */
  marks: string
  start: number
  end: number
}

/** The letters of a text, each with its marks, a gap as one space; tatweel and bidi controls are none. */
function lettersOf(text: string): Letter[] {
  const letters: Letter[] = []
  let at = 0
  for (const character of text) {
    const end = at + character.length
    const last = letters.at(-1)
    if (last && /\p{M}/u.test(character)) {
      // A hamza typed apart from its alef is part of the letter; a vowel is not.
      const joined = (last.letter + character).normalize('NFC')
      if ([...joined].length === 1 || !isArabicDiacritic(character)) last.letter = joined
      else last.marks += character
      last.end = end
    } else if (/\s/.test(character)) {
      if (last?.letter !== ' ') letters.push({ letter: ' ', marks: '', start: at, end })
    } else if (character !== TATWEEL && !BIDI_CONTROL.test(character)) {
      letters.push({ letter: character.normalize('NFC'), marks: '', start: at, end })
    }
    at = end
  }
  return letters
}

/** Is a word of these letters, whole or less its ending, one of the list's or of the project's names? */
const isOwnWord = (word: string, { stems, names }: Guide): boolean =>
  names.has(word) || !!stems?.has(word) || (ENDING.test(word) && !!stems?.has(word.replace(ENDING, '')))

/**
 * Can the letters in front of a term be read as joined to it, and not as the start of another
 * word? «وكلها» is و and «كلها», so each shorter way of cutting the front off is asked too.
 */
function joinedSafely(lead: string, letters: string, article: boolean, guide: Guide): boolean {
  if (!ARABIC_SCRIPT.test(letters) || OPENS_A_NAME.test(letters)) return true
  const term = letters.split(' ')[0]!
  if (!guide.stems || term.length < (article ? 2 : 4)) return false
  for (let at = 0; at < lead.length; at += 1) {
    if (ATTACHED.test(lead.slice(0, at)) && isOwnWord(lead.slice(at) + term, guide)) return false
  }
  return true
}

/** One term of the guide, ready to be looked for. */
interface GuideWord {
  letters: readonly string[]
  /** The marks on each letter, for a vocalised form. */
  marks: readonly string[] | null
  /** The respelling; empty where two entries give one word two readings, and neither is chosen. */
  said: string
}

/** The guide, and what is known of the words around it. */
export interface Guide {
  words: readonly GuideWord[]
  /** Words of their own, letters only, that a term with a letter joined to it is not. */
  names: ReadonlySet<string>
  /** The Arabic word list (ADR 0173); without it no joined letter is read. */
  stems?: Pick<ArabicStemLexicon, 'has'>
}

const tidy = (text: string): string => text.trim().replace(/\s+/gu, ' ')

/** Does the guide say anything? And does it hold Arabic, so that the word list is wanted? */
export const guideSpeaks = (terms: readonly PronunciationTerm[]): 'arabic' | 'other' | null => {
  const said = terms.filter(({ term, respelling }) => term.trim() && respelling.trim())
  return said.length === 0 ? null : said.some(({ term }) => ARABIC_SCRIPT.test(term)) ? 'arabic' : 'other'
}

export function guideOf(terms: readonly PronunciationTerm[], otherNames: readonly string[] = [], stems?: Guide['stems']): Guide {
  const words = new Map<string, GuideWord>()
  for (const { term, respelling } of terms) {
    const letters = lettersOf(tidy(term)).map(({ letter }) => letter)
    const said = tidy(respelling)
    if (letters.length === 0 || !said) continue
    const spoken = lettersOf(said)
    const key = letters.join('')
    const same = key === spoken.map(({ letter }) => letter).join('')
    const marks = same && spoken.some((letter) => letter.marks) ? spoken.map((letter) => letter.marks) : null
    if (same && !marks) continue
    const before = words.get(key)
    if (!before || (marks && !before.marks)) words.set(key, { letters, marks, said })
    else if (marks && before.marks && marks.join() !== before.marks.join()) words.set(key, { ...before, said: '' })
  }
  return {
    words: [...words.values()].sort((a, b) => b.letters.length - a.letters.length),
    names: new Set([...terms.map(({ term }) => term), ...otherNames].map((name) => arabicTokenKey(name.trim()))),
    stems,
  }
}

interface Place {
  word: GuideWord
  /** The term's letters here, and how many of its own are not written (the alef of ال after ل). */
  here: readonly Letter[]
  unwritten: 0 | 1
  /** What is joined to its front. */
  lead: string
}

/** Every place a term stands, in reading order. */
function placesIn(text: string, guide: Guide): Place[] {
  const letters = lettersOf(text)
  // Most lines hold no term. The first letter is left out: it may be a capital here, or ال's alef.
  const plain = letters.map(({ letter }) => letter).join('')
  const words = guide.words.filter(({ letters: [, ...rest] }) => plain.includes(rest.join('')))
  if (words.length === 0) return []
  const places: Place[] = []
  const wordLetter = (at: number) => WORD_LETTER.test(letters[at]?.letter ?? ' ')
  const leadTo = (at: number) => {
    let from = at
    while (from > 0 && wordLetter(from - 1)) from -= 1
    return letters.slice(from, at).map(({ letter }) => letter).join('')
  }
  const stands = (word: GuideWord, at: number, unwritten: 0 | 1): Place | null => {
    const wanted = word.letters.slice(unwritten)
    // The capital a sentence gives its first word is no other word.
    if (!wanted.every((letter, i) => letters[at + i]?.letter === letter || (i === 0 && letters[at]?.letter === letter.toUpperCase()))) return null
    if (wordLetter(at + wanted.length)) return null
    const lead = leadTo(at)
    if (lead === '' ? unwritten : !(unwritten ? /^[وف]?ل$/u : ATTACHED).test(lead)) return null
    if (lead !== '' && !joinedSafely(lead, wanted.join(''), unwritten === 1 || /[ال]ل$/u.test(lead), guide)) return null
    return { word, here: letters.slice(at, at + wanted.length), unwritten, lead }
  }
  for (let at = 0; at < letters.length; at += places.at(-1)?.here[0] === letters[at] ? places.at(-1)!.here.length : 1) {
    for (const word of words) {
      const article = word.letters[0] === 'ا' && word.letters[1] === 'ل' && word.letters[2] !== 'ل'
      const place = stands(word, at, 0) ?? (article ? stands(word, at, 1) : null)
      if (!place) continue
      places.push(place)
      break
    }
  }
  return places
}

/** A vocalised word where it stands: what each character of `[start, end)` is shown as. */
export interface ReadingAid {
  start: number
  end: number
  characters: readonly string[]
  /** The guide's own respelling. */
  said: string
}

const vowelsOf = (marks: string): string => marks.replace(SHADDA, '')
const lacks = (marks: string, other: string): boolean => [...other].some((mark) => !marks.includes(mark))

/** The marks each letter here is given, or null where the writer's own say another reading. */
function marksAt({ word, here, unwritten, lead }: Place, bare: boolean): string[] | null {
  if (!word.marks || !word.said) return null
  const guide = word.marks.slice(unwritten)
  let more = false
  let less = false
  const given = here.map(({ marks: own }, i) => {
    const marks = guide[i] ?? ''
    // The article doubles the letter after it, and that is the article's doing.
    const doubled = i === 0 && lead.endsWith('ل') && own.includes(SHADDA) && !marks.includes(SHADDA) ? SHADDA : ''
    const written = doubled ? own.replace(SHADDA, '') : own
    if (written.includes(SHADDA) && !marks.includes(SHADDA)) return null
    const last = here[i + 1]?.letter === ' ' || i === here.length - 1
    if (!last) {
      if (vowelsOf(written) && marks.includes(SHADDA) && !written.includes(SHADDA)) return null
      more ||= lacks(written, marks)
      less ||= lacks(marks, written)
    } else if (vowelsOf(written) && lacks(marks, vowelsOf(written))) {
      const double = marks.includes(SHADDA) ? SHADDA : ''
      return bare ? double : double + vowelsOf(written)
    }
    return bare ? marks : doubled + marks
  })
  if ((more && less) || given.some((marks) => marks === null)) return null
  return less && !bare ? here.map(({ marks }) => marks) : (given as string[])
}

function aidAt(text: string, place: Place, bare: boolean): ReadingAid | null {
  const marks = marksAt(place, bare)
  const start = place.here[0]!.start
  const end = place.here.at(-1)!.end
  if (!marks) return null
  // What stands between two letters and is no mark (a tatweel, a bidi control) stays.
  const characters = text.slice(start, end).split('').map((character) => (/[\p{M}\p{Cs}]/u.test(character) ? '' : character))
  place.here.forEach(({ letter, start: at }, i) => {
    if (letter !== ' ') characters[at - start] = letter + marks[i]
  })
  return { start, end, characters, said: place.word.said }
}

/**
 * The words of a text the guide gives in their vocalised form. `bare` leaves out the marks the
 * writer typed on the page, for a prompter that hides them: what is left is the aids alone.
 */
export function readingAidsIn(text: string, guide: Guide, bare: boolean): ReadingAid[] {
  return placesIn(text, guide).flatMap((place) => aidAt(text, place, bare) ?? [])
}

/**
 * A stretch of a text as it is shown, from `at` in it: the aids' own characters, and what is not
 * theirs as `rest` gives it. A word cut by its formatting takes each letter's marks on its own side.
 */
export function withAids(stretch: string, at: number, aids: readonly ReadingAid[], rest: (text: string, at: number) => string): string {
  const end = at + stretch.length
  let out = ''
  let from = at
  const keep = (to: number) => {
    if (to > from) out += rest(stretch.slice(from - at, to - at), from)
  }
  for (const aid of aids) {
    const start = Math.max(aid.start, from)
    const stop = Math.min(aid.end, end)
    if (start >= stop) continue
    keep(start)
    out += aid.characters.slice(start - aid.start, stop - aid.start).join('')
    from = stop
  }
  keep(end)
  return out
}

/**
 * What a voice says in place of the guide's words in this stretch. A respelling in letters the
 * stretch's voice does not read (a Latin one in Arabic) is left out, and the word is said as written.
 */
export function guideSaidIn(text: string, language: PassageLanguage, guide: Guide): SpokenAs[] {
  return placesIn(text, guide).flatMap((place): SpokenAs[] => {
    const { word, here, unwritten, lead } = place
    const start = here[0]!.start
    const end = here.at(-1)!.end
    if (word.marks) {
      const aid = aidAt(text, place, false)
      if (!aid) return []
      const from = aid.characters.flatMap((said, i) => said.split('').map(() => i))
      return [{ start, end, text: aid.characters.join(''), from: [...from.slice(0, -1), end - start - 1] }]
    }
    if (!word.said || ARABIC_SCRIPT.test(word.said) !== (language === 'ar')) return []
    // After ل the article loses its alef, in a respelling as in the word; ال is never said twice.
    if (lead.endsWith('ل') && word.said.startsWith('ال') !== (unwritten === 1)) return []
    return [{ start, end, ...wordByWord(text.slice(start, end), word.said.slice(unwritten)) }]
  })
}

/** A respelling over a term: each word of it over the word it stands for, or over the whole term. */
function wordByWord(term: string, said: string): Pick<SpokenAs, 'text' | 'from'> {
  const words = [...term.matchAll(/\S+/gu)].map((found) => ({ from: found.index, to: found.index + found[0].length - 1 }))
  const spoken = said.split(' ')
  const from = spoken.flatMap((word, i) => {
    const over = words.length === spoken.length ? words[i]! : { from: 0, to: term.length - 1 }
    return [...word.split('').map((_, at) => (at === word.length - 1 ? over.to : over.from)), over.to]
  })
  return { text: said, from: from.slice(0, said.length) }
}
