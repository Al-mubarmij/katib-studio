/**
 * Katib core — WHICH LANGUAGE A PASSAGE IS IN (WCAG 2.2 SC 3.1.2, Language of Parts;
 * ADR 0164, ADR 0240 §5).
 *
 * `dir="auto"` tells a browser which way a passage runs, which is what a reader SEES. A
 * screen reader picks its pronunciation rules from `lang`, which is what a listener
 * HEARS. So an Arabic paragraph on an English page, with no `lang`, is read out with
 * English phonetics. ADR 0164 fixed that on the hand-off page with a private function in
 * `deliverableExports.ts`; this file is that same function, lifted so the canvas, the
 * interface's own surfaces (`@katib/ui`'s `<Bidi>` and `autoDir`) and the hand-off page
 * share ONE rule.
 *
 * THE RULE IS THE TEXT'S SCRIPT, per element, against the language the element inherits.
 * Nothing in a `.ktb` records a language ("No language is stored anywhere", beside
 * `PREDOMINANTLY_ARABIC_SHARE` in `document.ts`), and direction is not language. What the
 * studio does compute, everywhere, is script: `arabicLetterCounts` (cached by content)
 * and the one threshold, `PREDOMINANTLY_ARABIC_SHARE`.
 *
 *  · More than half the letters are Arabic script → `ar`, unless the element already
 *    inherits Arabic.
 *  · Any other text with letters → `en`, but ONLY when the element inherits Arabic. Latin
 *    script settles nothing by itself (it writes English, French, product names), so on a
 *    page in any other language it is left to inherit.
 *  · No letters (digits, a timecode, punctuation) → nothing.
 *
 * The inherited language is compared by its primary subtag (`ar-EG` is Arabic), which is
 * the part H58 says matters.
 *
 * STATED LIMITS, carried over from ADR 0164 unchanged. The mark is per element, from the
 * majority of its letters. A Latin name inside an Arabic element is read by that
 * element's language, which the criterion excuses for proper names and technical terms.
 * Script is not language: Arabic script also writes Persian and Urdu, and the mapping
 * holds because the studio's content languages are the Charter's two.
 *
 * PURE: no DOM, no clock.
 */
import { PREDOMINANTLY_ARABIC_SHARE } from './document'
import { arabicLetterCounts } from './searchNormalization'

/** The two content languages a passage can be marked with by its script alone. */
export type PassageLanguage = 'ar' | 'en'

/** A BCP 47 tag's primary subtag, lower-cased: `ar` for `ar-EG`, `en` for `EN`. */
export function primaryLanguage(code: string): string {
  const hyphen = code.indexOf('-')
  return (hyphen === -1 ? code : code.slice(0, hyphen)).trim().toLowerCase()
}

/**
 * The passage's own language when it differs from what it inherits, else null. See the
 * file comment for the rule and its limits.
 */
export function languageOfText(text: string, inherited: string): PassageLanguage | null {
  const { letters, arabicLetters } = arabicLetterCounts(text)
  if (letters === 0) return null
  const inheritsArabic = primaryLanguage(inherited) === 'ar'
  if (arabicLetters / letters > PREDOMINANTLY_ARABIC_SHARE) return inheritsArabic ? null : 'ar'
  return inheritsArabic ? 'en' : null
}
