/**
 * Katib core — how close each part of a piece READS to its own opening (ADR 0015).
 *
 * What it is, in one sentence: for every section, a plain text-similarity number
 * against the document's opening, so a writer can SEE where the piece stops sounding
 * like the thing it promised to be.
 *
 * The method, stated out loud (ADR 0004 — a proxy is allowed only if it says what it
 * counted, in the same breath, every time it is shown):
 *  - The OPENING is the document title plus the first section, capped at the first
 *    `OPENING_WINDOW_WORDS` (100) words. That is "the top of the piece" as a reader
 *    meets it — the title and the first page, nothing further.
 *  - Each SECTION is its own heading plus prose, capped at the SAME 100 words. Same
 *    size window on both sides, so a long section is not punished for being long and
 *    a short one is not flattered for being short.
 *  - The number is the Sørensen–Dice coefficient over character bigrams — the very
 *    same `similarity` function the matcher uses to re-anchor Takes (`matcher.ts`).
 *    No new maths, no weighting, no AI, no sentiment: shared vocabulary and phrasing
 *    and nothing else. 1 = the same words, 0 = nothing in common.
 *
 * What it is NOT: a score, a grade, or a verdict. A section can read nothing like the
 * opening because it is a bad drift OR because it is the turn the piece needed. The
 * tool counts; the writer decides. The UI must carry the caption that says so.
 *
 * PURE: no clock, no I/O, no dependency beyond the core itself.
 */
import { type StudioDocument } from './document'
import { similarity } from './matcher'
import { countWords } from './runtime'

/** How many words of each side are compared. The same window on both, on purpose. */
export const OPENING_WINDOW_WORDS = 100

/** One section's likeness to the opening. */
export interface SectionOpeningLikeness {
  sectionId: string
  /** The section's own heading, as the writer typed it (may be empty). */
  title: string
  /**
   * Sørensen–Dice similarity in [0,1] between this section's window and the opening
   * window. 0 whenever either side has no words at all — nothing to compare is not
   * "nothing in common", but it is the only honest number to show for it.
   */
  score: number
  /** How many words of this section went into the comparison (≤ the window). */
  words: number
  /** True for the section the opening was taken from — it is compared with itself. */
  isOpening: boolean
}

/** The whole strip: what was compared, and every section's number. */
export interface OpeningLikeness {
  /** The exact opening text every section was measured against. */
  opening: string
  /** How many words the opening window kept (≤ `OPENING_WINDOW_WORDS`). */
  openingWords: number
  /** The cap used on both sides — the number the caption quotes. */
  windowWords: number
  /** One entry per section, in document order. */
  sections: SectionOpeningLikeness[]
}

/** The first `limit` whitespace-separated words of `text` (trimmed, spacing collapsed). */
export function firstWords(text: string, limit: number): string {
  const words = text.trim().split(/\s+/).filter(Boolean)
  return words.slice(0, limit).join(' ')
}

/** A section as it is compared: its heading and its prose together. */
function sectionWindow(title: string, body: string): string {
  return firstWords(`${title}\n\n${body}`, OPENING_WINDOW_WORDS)
}

/**
 * The text the whole piece is measured against: the document title plus the first
 * section, capped at the window. An empty document (or one whose opening has no words
 * yet) gives an empty string, and every section then scores 0 — never a fake 1 from
 * comparing two blanks.
 */
export function openingWindow(doc: StudioDocument): string {
  const first = doc.sections[0]
  const body = first ? `${first.title}\n\n${first.body}` : ''
  return firstWords(`${doc.title}\n\n${body}`, OPENING_WINDOW_WORDS)
}

/**
 * Every section's likeness to the opening, in document order (see the file header for
 * the exact method). Deterministic and pure; returns an empty `sections` list for a
 * document with no sections.
 */
export function openingLikeness(doc: StudioDocument): OpeningLikeness {
  const opening = openingWindow(doc)
  const openingWords = countWords(opening)
  const firstId = doc.sections[0]?.id ?? null
  const sections = doc.sections.map((section) => {
    const window = sectionWindow(section.title, section.body)
    const words = countWords(window)
    return {
      sectionId: section.id,
      title: section.title,
      // Two empty windows are "identical" to a text comparison, which would read as a
      // perfect 1 — a number that means nothing. Nothing to compare scores 0.
      score: openingWords === 0 || words === 0 ? 0 : similarity(opening, window),
      words,
      isOpening: section.id === firstId,
    }
  })
  return { opening, openingWords, windowWords: OPENING_WINDOW_WORDS, sections }
}
