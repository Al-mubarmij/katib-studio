/**
 * Pure sort + filter for the Library's documents grid. No React, no storage — just
 * data in, data out — so the rules can be unit-tested on their own (mirrors
 * @katib/core's findReplace). The React page stays thin and calls `applyLibraryView`.
 *
 * Everything here is honest, plain-value ordering (ADR 0004): a real timestamp, a
 * title, a word count, a format label — never a score.
 */
import { type DocumentSummary } from '@katib/core'

/** The four familiar orderings, presented in a "Sort:" dropdown. */
export type SortKey = 'updated' | 'name' | 'words' | 'format'

/** The filter value: `ALL_FORMATS`, or a real Format id. */
export const ALL_FORMATS = 'all'

/** A saved/active Library view: which ordering, and which format is filtered to. */
export interface LibraryView {
  sort: SortKey
  /** `ALL_FORMATS` to show everything, or a Format id to keep only that format. */
  formatId: string
}

/** Conventional defaults: newest-updated first, no format filter. */
export const DEFAULT_VIEW: LibraryView = { sort: 'updated', formatId: ALL_FORMATS }

/** Resolve a Format id to its display label — injected so this module needs no pack import. */
export type FormatLabelOf = (formatId: string) => string

const SORT_KEYS: readonly SortKey[] = ['updated', 'name', 'words', 'format']

/** Type guard for a persisted sort value (an unknown string from localStorage). */
export function isSortKey(value: unknown): value is SortKey {
  return typeof value === 'string' && (SORT_KEYS as readonly string[]).includes(value)
}

/** Parse an ISO timestamp to millis; an unreadable date sorts as the oldest possible. */
function updatedMillis(doc: DocumentSummary): number {
  const t = new Date(doc.updatedAt).getTime()
  return Number.isNaN(t) ? 0 : t
}

/** A→Z, locale-aware and case-insensitive, so EN and AR titles both order sensibly. */
function byName(a: DocumentSummary, b: DocumentSummary): number {
  return a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true })
}

/**
 * Keep only documents of `formatId`; `ALL_FORMATS` keeps everything. Pure — returns
 * a new array and never mutates the input.
 */
export function filterByFormat(docs: DocumentSummary[], formatId: string): DocumentSummary[] {
  if (formatId === ALL_FORMATS) return docs.slice()
  return docs.filter((doc) => doc.formatId === formatId)
}

/**
 * Sort by the chosen key. Pure (copies first). Ties fall back to Name (A→Z), then id,
 * so the order is fully deterministic regardless of the input order.
 */
export function sortDocuments(
  docs: DocumentSummary[],
  sort: SortKey,
  labelOf: FormatLabelOf,
): DocumentSummary[] {
  const tieBreak = (a: DocumentSummary, b: DocumentSummary): number =>
    byName(a, b) || a.id.localeCompare(b.id)

  return docs.slice().sort((a, b) => {
    switch (sort) {
      case 'name':
        return byName(a, b) || a.id.localeCompare(b.id)
      case 'words':
        return b.wordCount - a.wordCount || tieBreak(a, b) // high → low
      case 'format':
        return labelOf(a.formatId).localeCompare(labelOf(b.formatId)) || tieBreak(a, b)
      case 'updated':
      default:
        return updatedMillis(b) - updatedMillis(a) || tieBreak(a, b) // newest first
    }
  })
}

/** Filter then sort — the one call the Library page makes. Pure. */
export function applyLibraryView(
  docs: DocumentSummary[],
  view: LibraryView,
  labelOf: FormatLabelOf,
): DocumentSummary[] {
  return sortDocuments(filterByFormat(docs, view.formatId), view.sort, labelOf)
}
