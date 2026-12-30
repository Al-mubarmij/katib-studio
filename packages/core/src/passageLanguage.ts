/**
 * Katib core — WHICH LANGUAGE A PASSAGE IS IN, AND WHICH WAY IT RUNS (WCAG 2.2 SC 3.1.2,
 * Language of Parts; ADR 0164, ADR 0240 §5, ADR 0243 point 6).
 *
 * `dir` is what a reader SEES. A screen reader picks its pronunciation rules from `lang`,
 * which is what a listener HEARS. So an Arabic paragraph on an English page, with no `lang`,
 * is read out with English phonetics. Both are asked here, of ONE reading of the text, so
 * they cannot disagree: the canvas's `lang`, the interface's own surfaces (`@katib/ui`'s
 * `<Bidi>` and `autoDir`), the hand-off's pages, the emails and the Word files.
 *
 * THE RULE IS THE TEXT'S SCRIPT, per element. Nothing in a `.ktb` records a language of a
 * text's own accord.
 *
 *  · A text in one script is in that script's language, and `dir="auto"` runs it rightly.
 *  · A text in both is in the language MOST OF ITS WORDS are in, and its direction is said
 *    outright. `dir="auto"` goes by the first letter, which is wrong whenever a sentence opens
 *    with the other language's word: "«طازة كل يوم» is wrong twice", "Instagram ما يحتاج…". The
 *    HTML standard calls that rule "very crude" and asks authors for a better one; Google's
 *    Closure Library and Twitter's text box both count.
 *  · WORDS, not letters, as Closure counts them (`goog.i18n.bidi.estimateDirection`): a word is
 *    on the side of its first letter, so «وInstagram» is Arabic. One Latin name has more letters
 *    than the three Arabic words around it, and an address more than its sentence, so letters
 *    put «في Katib Studio يوم 12» on the left. An address, a file's name and a handle are not
 *    counted (Closure, Twitter), nor what stands in quotation marks, as in a post (ADR 0258):
 *    a remark about a line is not in the line's language. With nothing else there, they are.
 *  · A tie goes to the first word, as `dir="auto"` would have it.
 *  · A direction mark in front of the text holds it, as it holds a post's line (`postText.ts`).
 *
 * `lang` is said against the language the element inherits:
 *  · Arabic → `ar`, unless the element already inherits Arabic.
 *  · Any other text with letters → `en`, but ONLY when the element inherits Arabic. Latin
 *    script settles nothing by itself (it writes English, French, product names), so on a
 *    page in any other language it is left to inherit.
 *  · No letters (digits, a timecode, punctuation) → nothing.
 *
 * The inherited language is compared by its primary subtag (`ar-EG` is Arabic), which is
 * the part H58 says matters.
 *
 * STATED LIMITS, carried over from ADR 0164. The mark is per element. A Latin name inside an
 * Arabic element is read by that element's language, which the criterion excuses for proper
 * names and technical terms. Script is not language: Arabic script also writes Persian and
 * Urdu, and the mapping holds because the studio's content languages are the Charter's two.
 *
 * NOT FOR A FIELD somebody is typing in, nor for the page: a line must not turn over under the
 * hand. Those keep `dir="auto"` (`fieldDir` in `@katib/ui`).
 *
 * PURE: no DOM, no clock.
 */
import { firstStrongDirection, type ParagraphDirection } from './paragraphDirection'
import { arabicLetterCounts } from './searchNormalization'

/** The two content languages a passage can be marked with by its script alone. */
export type PassageLanguage = 'ar' | 'en'

/** A BCP 47 tag's primary subtag, lower-cased: `ar` for `ar-EG`, `en` for `EN`. */
export function primaryLanguage(code: string): string {
  return code.split('-')[0]!.trim().toLowerCase()
}

/** The direction of a text that holds both scripts, or null for one that does not. */
function mixedDirection(text: string): ParagraphDirection | null {
  const { letters, arabicLetters, mostlyArabic } = arabicLetterCounts(text)
  if (arabicLetters === 0 || arabicLetters === letters || /^[\u200e\u200f\u061c]/.test(text)) return null
  return mostlyArabic ? 'rtl' : 'ltr'
}

/** The `dir` of an element that shows a text: said outright where it holds both scripts, `auto` where not. */
export const dirOfText = (text: string): ParagraphDirection | 'auto' => mixedDirection(text) ?? 'auto'

/** The way a text runs, or null where it has no letters. */
export const directionOfText = (text: string): ParagraphDirection | null => mixedDirection(text) ?? firstStrongDirection(text)

/** Which of the two a text is written in, or null where it has no letters, as «89» has none. */
export function languageOfWords(text: string): PassageLanguage | null {
  const { letters, mostlyArabic } = arabicLetterCounts(text)
  return letters === 0 ? null : mostlyArabic ? 'ar' : 'en'
}

/**
 * The passage's own language when it differs from what it inherits, else null. See the
 * file comment for the rule and its limits.
 */
export function languageOfText(text: string, inherited: string): PassageLanguage | null {
  const own = languageOfWords(text)
  return own === null || (own === 'ar') === (primaryLanguage(inherited) === 'ar') ? null : own
}
