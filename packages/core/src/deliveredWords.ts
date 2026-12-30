/**
 * Katib core: the writer's words on a page or in a file that is handed off, in quotation marks and
 * with their own direction and language. Taken by the exporters (`deliverableExports.ts`) and by the
 * lines a quote's translations have there (`quoteTranslations.ts`).
 */
import { isolateAuto } from './bidiIsolate'
import { dirOfText, languageOfText } from './passageLanguage'
import type { PublishLanguage } from './publishChrome'

/**
 * The quote characters a writer might already have typed around their own words —
 * straight and curly, both directions. Used only to decide whether a quote card needs
 * to ADD marks, never to alter what the writer wrote.
 */
const QUOTE_MARK_CHARS = new Set(['"', "'", '“', '”', '‘', '’'])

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

/** Words in quotation marks, unless the writer has typed their own around them. */
export const inQuotes = (text: string, isolate = isolateIfPresent): string => (isAlreadyQuoted(text) ? isolate(text.trim()) : `“${isolate(text)}”`)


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
