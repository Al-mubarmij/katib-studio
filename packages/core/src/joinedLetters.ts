/**
 * Katib core: is a word a name with letters joined to its front, or another word (ADR 0257 VD-4,
 * VD-11)? Arabic writes و ف ب ك ل and ال onto the word after them, and a word that only looks like
 * that is left alone («وسام», for و and «سام»). Three things tell it: the word list, the project's
 * other names, and the length, since a short name behind one letter is another word too often
 * («كريم» for ك and «ريم», which the word list does not know): three letters or fewer take ال and
 * what stands before it, and no letter alone. ADR 0257 has the measure. Pure.
 */
import type { ArabicStemLexicon } from './arabicSpelling'
import { arabicTokenKey } from './arabicText'
import { ARABIC_SCRIPT } from './searchNormalization'

const BIDI_CONTROLS = /\p{Bidi_Control}/gu
const ALEFS = /[آأإٱ]/gu

/** The letters of these words: no diacritics, no tatweel, no bidi controls. */
export const lettersOf = (raw: string): string => arabicTokenKey(raw).replace(BIDI_CONTROLS, '')

/** The same with one alef and one case, to tell whether two words are one. */
export const foldedLetters = (raw: string): string => lettersOf(raw).replace(ALEFS, 'ا').toLowerCase()

/** What Arabic writes joined to the front of a word; the س of a verb is never one of them. */
export const ATTACHED = /^[وف]?(?:لل|[بكل]?(?:ال)?)$/u
/**
 * What is written onto a word's end: the pronouns, which make «كلها» a word of «كل» and not ك with
 * «لها», and ا, ات and ة, which make «فعليا» one of «فعلي» and not ف with «عليا».
 */
const ENDING = /(?:ها|هم|هن|كم|كن|نا|ه|ات|ا|ة)$/u
/** The words a name of two words opens with, which no letter in front turns into another name. */
const OPENS_A_NAME = /^(?:أم|أبو|أبا|أبي|آل|ابن|بنت|عبد|ذو) /u

export interface OwnWords {
  /** The Arabic word list (ADR 0173); without it no joined letter is read. */
  stems?: Pick<ArabicStemLexicon, 'has'>
  /** Words of their own, letters only. */
  names?: ReadonlySet<string>
}

/** Is a word of these letters, whole or less its ending, one of the list's or of the names? */
const isOwnWord = (word: string, { stems, names }: OwnWords): boolean =>
  !!names?.has(word) || !!stems?.has(word) || (ENDING.test(word) && !!stems?.has(word.replace(ENDING, '')))

/**
 * Can `lead`, in front of a name of these letters, be read as joined to it, and not as the start of
 * another word? «وكلها» is و and «كلها», so each shorter way of cutting the front off is asked too.
 * `least` is the fewest letters it may have, where more than its length tells it (`motifs.ts`).
 */
export function joinedSafely(lead: string, letters: string, article: boolean, own: OwnWords, least = article ? 2 : 4): boolean {
  if (!ARABIC_SCRIPT.test(letters) || OPENS_A_NAME.test(letters)) return true
  const first = letters.split(' ')[0]!
  if (!own.stems || first.length < least) return false
  for (let at = 0; at < lead.length; at += 1) {
    if (ATTACHED.test(lead.slice(0, at)) && isOwnWord(lead.slice(at) + first, own)) return false
  }
  return true
}
