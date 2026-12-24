/**
 * Katib core: WHICH ARABIC A PASSAGE IS IN (ADR 0257 VD-18).
 *
 * The writer says it, for the script (the project's language, ADR 0243) and for a paragraph
 * (`ParagraphSettings.lang`). A paragraph's own is what it is in, and the script's is what the rest
 * of the Arabic is in. Where neither is said, nothing is known and nothing is claimed: the studio
 * never reads a dialect from the words.
 *
 * `ar` is Modern Standard, which is also what every file the studio writes calls Arabic it knows no
 * more of. So only a dialect changes a file, and a script with none is written as it always was.
 *
 * Fetched with the files and the checks, never at the start (ADR 0129). Pure.
 */
import { documentIsPredominantlyArabic, type Section, type StudioDocument } from './document'
import { bodyParagraphRanges, paragraphDirectionsOf, paragraphSpanAt, type ParagraphDirectionSpan } from './paragraphDirection'
import { languageOfText } from './passageLanguage'

/** Modern Standard Arabic's tag, and plain Arabic's. */
export const STANDARD_ARABIC = 'ar'

const isArabic = (text: string) => languageOfText(text, '') === STANDARD_ARABIC

/** The dialect a paragraph is in: its own, or the script's. None where it is standard or not said. */
export function dialectOf(span: Pick<ParagraphDirectionSpan, 'lang'> | undefined, script: string | undefined): string | undefined {
  const lang = span?.lang ?? script
  return lang === STANDARD_ARABIC ? undefined : lang
}

/**
 * The document as its files are written: each Arabic paragraph in a dialect says so (`lang`), and no
 * other paragraph does. `script` is the variety the whole script is in, where the writer said.
 */
export function inItsVariety(doc: StudioDocument, script: string | undefined): StudioDocument {
  let changed = false
  const sections = doc.sections.map((section): Section => {
    const spans = paragraphDirectionsOf(section)
    if (!dialectOf(undefined, script) && !spans.some(({ lang }) => lang)) return section
    changed = true
    const said = bodyParagraphRanges(section.body).flatMap((range): ParagraphDirectionSpan[] => {
      const { lang: own, ...held }: ParagraphDirectionSpan = paragraphSpanAt(spans, range.start) ?? range
      const lang = isArabic(section.body.slice(range.start, range.end)) ? dialectOf({ lang: own }, script) : undefined
      return lang || held.dir || held.unchecked ? [{ ...held, ...(lang && { lang }) }] : []
    })
    const { paragraphDirections: _, ...rest } = section
    return said.length > 0 ? { ...rest, paragraphDirections: said } : rest
  })
  return changed ? { ...doc, sections } : doc
}

/** The dialects of the Arabic paragraphs of a section between two places, in `inItsVariety`'s document. */
function dialectsIn(section: Section, from = 0, to = Infinity): (string | undefined)[] {
  const spans = paragraphDirectionsOf(section)
  return bodyParagraphRanges(section.body)
    .filter(({ start, end }) => start < to && end > from && isArabic(section.body.slice(start, end)))
    .map(({ start }) => paragraphSpanAt(spans, start)?.lang)
}

const theOne = (found: readonly (string | undefined)[]) => (new Set(found).size === 1 ? found[0] : undefined)

/** The one dialect a passage of a section is in, where it has one. */
export const dialectOfPassage = (section: Section, from: number, to: number): string | undefined => theOne(dialectsIn(section, from, to))

/** The one dialect the whole of a script is in, for a file that can say it only once: a script that
 *  is mostly Arabic, with every Arabic paragraph in that dialect. */
export const dialectOfScript = (doc: StudioDocument): string | undefined =>
  documentIsPredominantlyArabic(doc) ? theOne(doc.sections.flatMap((section) => dialectsIn(section))) : undefined
