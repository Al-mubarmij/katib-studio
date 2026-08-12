/**
 * Katib core — the "have I written this before?" concordance (salvage: the single
 * highest-value reclaimed gap). A normalization-tolerant full-text search across the
 * WHOLE back-catalogue, not just the open piece. Pure — the caller supplies the docs
 * (the state layer loads them from the repository).
 */
import { type StudioDocument } from './document'
import { findSearchSpans, normalizeSearchText, searchSnippetBounds } from './searchNormalization'

export interface SearchHit {
  docId: string
  docTitle: string
  sectionId: string
  sectionTitle: string
  /** A short excerpt of the body around the match. */
  snippet: string
}

const SNIPPET_PAD = 32

/** Search every section body across `docs` for `query`. Returns one hit per match
 *  location (capped per section to avoid flooding), newest document first. */
export function searchDocuments(docs: StudioDocument[], query: string): SearchHit[] {
  const q = normalizeSearchText(query).text.trim()
  if (q.length < 2) return []

  const ordered = [...docs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const hits: SearchHit[] = []

  for (const doc of ordered) {
    for (const section of doc.sections) {
      for (const match of findSearchSpans(section.body, q, { limit: 5 })) {
        const { start, end } = searchSnippetBounds(section.body, match, SNIPPET_PAD)
        const prefix = start > 0 ? '…' : ''
        const suffix = end < section.body.length ? '…' : ''
        hits.push({
          docId: doc.id,
          docTitle: doc.title,
          sectionId: section.id,
          sectionTitle: section.title,
          snippet: `${prefix}${section.body.slice(start, end).trim()}${suffix}`,
        })
      }
    }
  }
  return hits
}
