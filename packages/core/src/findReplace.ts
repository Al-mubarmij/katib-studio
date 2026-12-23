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
import type { StudioDocument } from './document'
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
