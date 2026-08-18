/**
 * Katib core — Find and replace (the familiar Docs / Word "Edit ▸ Find and replace").
 *
 * Pure text search-and-replace across a whole document: every section's TITLE and
 * BODY is searched, in order. Case-insensitive by default (the familiar default),
 * with an opt-in case-sensitive mode. Nothing here mutates the input — `replaceAll`
 * returns a brand-new document, so it drops straight into the state layer, which
 * stamps `updatedAt` on apply (mirroring `updateSection` in `document.ts`).
 *
 * The query is treated as plain literal text (NOT a pattern), so a user searching
 * for "a.b" or "$5" matches those exact characters — no regex surprises.
 */
import { type StudioDocument } from './document'
import { marksOf, remapTextMarks } from './textMarks'
import { findSearchSpans, type RawSearchSpan } from './searchNormalization'

export interface FindReplaceOptions {
  /** Match upper/lower case exactly. Defaults to false (case-insensitive), the familiar default. */
  caseSensitive?: boolean
}

/** Which editable field of a section a match sits in. */
export type MatchField = 'title' | 'body'

/**
 * One occurrence of the query in the document. `start`/`end` are character offsets
 * into that field's text, so the UI can select exactly the matched span (the same
 * offsets a textarea's `setSelectionRange` wants).
 */
export interface Match {
  sectionId: string
  field: MatchField
  start: number
  end: number
}

/**
 * Replace every non-overlapping occurrence of `needle` in `hay` with `replacement`.
 * Matching honours `caseSensitive`, but the surrounding text keeps its original
 * casing (only the matched spans are swapped). Returns the same string reference
 * (no allocation) when there is nothing to replace.
 */
function replaceInString(
  hay: string,
  needle: string,
  replacement: string,
  caseSensitive: boolean,
): { text: string; count: number } {
  const spans = findSearchSpans(hay, needle, { caseSensitive })
  if (spans.length === 0) return { text: hay, count: 0 }
  let result = ''
  let last = 0
  for (const span of spans) {
    result += hay.slice(last, span.start) + replacement
    last = span.end
  }
  result += hay.slice(last)
  return { text: result, count: spans.length }
}

/** The raw UTF-16 spans of every non-overlapping occurrence. */
function spansInString(hay: string, needle: string, caseSensitive: boolean): RawSearchSpan[] {
  return findSearchSpans(hay, needle, { caseSensitive })
}

/**
 * Every occurrence of `query` across the whole document, in reading order: for each
 * section in turn its title first, then its body, left-to-right. Each match carries
 * the field and the character span, so the UI can walk matches (Next / Previous),
 * show "3 of 12", and select the exact text. An empty query returns no matches.
 *
 * This is the navigation companion to `countMatches` (a total) and `replaceAll` (a
 * whole-document swap): `countMatches(doc, q) === findMatches(doc, q).length`.
 */
export function findMatches(
  doc: StudioDocument,
  query: string,
  opts: FindReplaceOptions = {},
): Match[] {
  if (query.length === 0) return []
  const caseSensitive = opts.caseSensitive ?? false
  const matches: Match[] = []
  for (const section of doc.sections) {
    for (const span of spansInString(section.title, query, caseSensitive)) {
      matches.push({ sectionId: section.id, field: 'title', ...span })
    }
    for (const span of spansInString(section.body, query, caseSensitive)) {
      matches.push({ sectionId: section.id, field: 'body', ...span })
    }
  }
  return matches
}

/**
 * How many times `query` appears across the whole document — every section title
 * plus every section body. An empty query matches nothing (0).
 */
export function countMatches(
  doc: StudioDocument,
  query: string,
  opts: FindReplaceOptions = {},
): number {
  if (query.length === 0) return 0
  const caseSensitive = opts.caseSensitive ?? false
  let total = 0
  for (const section of doc.sections) {
    total += spansInString(section.title, query, caseSensitive).length
    total += spansInString(section.body, query, caseSensitive).length
  }
  return total
}

/**
 * Replace every occurrence of `query` with `replacement` across the whole document
 * (section titles and bodies). PURE — the input `doc` is never mutated; a new
 * document is returned along with the number of replacements made. An empty query
 * is a no-op that returns the original document unchanged with a count of 0.
 */
export function replaceAll(
  doc: StudioDocument,
  query: string,
  replacement: string,
  opts: FindReplaceOptions = {},
): { doc: StudioDocument; count: number } {
  if (query.length === 0) return { doc, count: 0 }
  const caseSensitive = opts.caseSensitive ?? false
  let total = 0
  const sections = doc.sections.map((section) => {
    const title = replaceInString(section.title, query, replacement, caseSensitive)
    const body = replaceInString(section.body, query, replacement, caseSensitive)
    total += title.count + body.count
    if (title.count === 0 && body.count === 0) return section
    const next = { ...section, title: title.text, body: body.text }
    // The writer's formatting has to come with the words (ADR 0035 §5). Replace is the
    // canonical "a body changed and nobody said where the spans went" case, so it takes
    // the same conservative common-prefix/common-suffix remap `updateSection` applies:
    // a span in the untouched head keeps its offsets, one in the untouched tail shifts,
    // and one straddling the replacement is clipped back rather than spread over words
    // the writer never formatted. Residue-free, so a section with nothing left keeps no
    // key.
    if (body.count > 0) {
      const marks = remapTextMarks(marksOf(section), section.body, body.text)
      if (marks.length > 0) next.marks = marks
      else delete next.marks
    }
    return next
  })
  if (total === 0) return { doc, count: 0 }
  return { doc: { ...doc, sections }, count: total }
}
