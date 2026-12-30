/**
 * Katib core: the writer's words in a sentence of the studio's, on a page or in a file that is handed
 * off: in quotation marks, and with their own direction and language. Taken by the findings
 * (`checks.ts`, `jobFindings.ts`), by the exporters (`deliverableExports.ts`) and by the lines a quote's
 * translations have there (`quoteTranslations.ts`).
 */
import { isolateAuto } from './bidiIsolate'
import { dirOfText, directionOfText, languageOfText } from './passageLanguage'
import type { PublishLanguage } from './publishChrome'

/**
 * The quote characters a writer might already have typed around their own words —
 * straight, curly and « ». Used only to decide whether a quote card needs
 * to ADD marks, never to alter what the writer wrote.
 */
const QUOTE_MARK_CHARS = new Set(['"', "'", '“', '”', '‘', '’', '«', '»'])

/**
 * True when the trimmed text already starts AND ends with a quotation mark the writer
 * typed themselves — the guard `quoteCardsText` needs before wrapping in its own curly
 * quotes, so a card whose text was already quoted does not come out doubled
 * (`“"already quoted"”`, C-083.7).
 */
function isAlreadyQuoted(text: string): boolean {
  const trimmed = text.trim()
  return trimmed.length > 1 && QUOTE_MARK_CHARS.has(trimmed[0] ?? '') && QUOTE_MARK_CHARS.has(trimmed[trimmed.length - 1] ?? '')
}

/**
 * Wrap free writer text in `isolateAuto` (P10 item 3, ADR 0094) so a mixed
 * Arabic+English run cannot reorder wrongly when this plain-text/CSV file is opened in
 * some other app — the export-side equivalent of the editor's own `<Bidi>` isolation,
 * since a file has no DOM to isolate in. Only wraps when there is a run to isolate:
 * isolating an EMPTY string would inject two invisible control characters where a
 * caller elsewhere checks for a truly empty value (`screenNoteSource`'s `linked`
 * truthiness test is exactly that check), silently turning "no source" into "a source
 * of two invisible characters."
 */
export function isolateIfPresent(text: string): string {
  return text ? isolateAuto(text) : text
}

/** Words in quotation marks, unless the writer has typed their own around them: « » round Arabic ones
 *  (`research/arabic-script-standards-and-typography.md`), “ ” round the rest. */
export function inQuotes(text: string, isolate = isolateIfPresent): string {
  if (isAlreadyQuoted(text)) return isolate(text.trim())
  return directionOfText(text) === 'rtl' ? `«${isolate(text)}»` : `“${isolate(text)}”`
}

const RUNS_AGAINST = { ltr: /\p{Script=Arabic}/u, rtl: /(?!\p{Script=Arabic})\p{L}/u }
/**
 * Words of the writer's in a line of the studio's that runs one way: isolated where a letter in them runs
 * the other, or they take what stands beside them along; untouched where nothing in them can.
 */
export const beside = (words: string, way: 'ltr' | 'rtl'): string => (RUNS_AGAINST[way].test(words) ? isolateAuto(words) : words)

/** A name or some words of the writer's inside an English sentence of the studio's. */
export const nameInQuotes = (words: string): string => inQuotes(words, (text) => beside(text, 'ltr'))


/* ---- the language of a run, not only its direction (WCAG 2.2 SC 3.1.2) -------- */

/**
 * The run's direction (`dirOfText`) and, when its own script disagrees with the page's
 * language, `lang` as well (ADR 0164).
 *
 * THE DEFECT THIS CLOSES: every packet page sets `lang` ONCE, on `<html>`, from the
 * delivery language, and never again. `dir="auto"` on the cells and quotes below
 * fixes DIRECTION, which is what a reader SEES — but a screen reader picks its
 * pronunciation rules from `lang`, so an Arabic quote inside an English packet is
 * read out with English phonetics. That is WCAG 2.2 SC 3.1.2 (Language of Parts), an
 * A-level criterion.
 *
 * The rule, its deliberate asymmetry and its stated limits are `languageOfText`'s, in
 * `passageLanguage.ts`: one rule for this page, the canvas and every surface of the
 * studio that shows the writer's words (ADR 0240 §5). `dialect` is what the writer said of
 * these words (ADR 0257 VD-18), which a reading of their letters never gives.
 */
export function autoDirAttrs(text: string, language: PublishLanguage, dialect?: string): string {
  return ` dir="${dirOfText(text)}"${langAttr(text, language.code, dialect)}`
}

/** The language of words whose direction is already settled, where it is not the page's. */
export function langAttr(text: string, pageLanguage: string, dialect?: string): string {
  const code = dialect ?? languageOfText(text, pageLanguage)
  return code ? ` lang="${code}"` : ''
}
