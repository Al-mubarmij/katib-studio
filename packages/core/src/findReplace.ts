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

export interface FindReplaceOptions {
  /** Match upper/lower case exactly. Defaults to false (case-insensitive), the familiar default. */
  caseSensitive?: boolean
}

/** Count non-overlapping, left-to-right occurrences of `needle` in `hay`. */
function countInString(hay: string, needle: string, caseSensitive: boolean): number {
  if (needle.length === 0) return 0
  const h = caseSensitive ? hay : hay.toLowerCase()
  const n = caseSensitive ? needle : needle.toLowerCase()
  let count = 0
  let idx = h.indexOf(n, 0)
  while (idx !== -1) {
    count += 1
    idx = h.indexOf(n, idx + n.length)
  }
  return count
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
  if (needle.length === 0) return { text: hay, count: 0 }
  const h = caseSensitive ? hay : hay.toLowerCase()
  const n = caseSensitive ? needle : needle.toLowerCase()
  let result = ''
  let last = 0
  let count = 0
  let idx = h.indexOf(n, 0)
  while (idx !== -1) {
    result += hay.slice(last, idx) + replacement
    last = idx + n.length
    count += 1
    idx = h.indexOf(n, last)
  }
  if (count === 0) return { text: hay, count: 0 }
  result += hay.slice(last)
  return { text: result, count }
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
    total += countInString(section.title, query, caseSensitive)
    total += countInString(section.body, query, caseSensitive)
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
    return { ...section, title: title.text, body: body.text }
  })
  if (total === 0) return { doc, count: 0 }
  return { doc: { ...doc, sections }, count: total }
}
