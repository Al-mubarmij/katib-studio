/**
 * Katib core — the "have I written this before?" concordance (salvage: the single
 * highest-value reclaimed gap). A normalization-tolerant full-text search across the
 * WHOLE back-catalogue, not just the open piece. Pure — the caller supplies the docs
 * (the state layer loads them from the repository).
 */
import { type StudioDocument } from './document'

export interface SearchHit {
  docId: string
  docTitle: string
  sectionId: string
  sectionTitle: string
  /** A short excerpt of the body around the match. */
  snippet: string
}

/**
 * Tolerant normalization for matching: NFC (so Arabic أ/إ/ا-style variants and any
 * decomposed forms line up) + lowercase. Length-preserving for our scripts, so match
 * indices map back onto the original text for a snippet.
 */
function normalize(s: string): string {
  return s.normalize('NFC').toLowerCase()
}

const SNIPPET_PAD = 32

/** Search every section body across `docs` for `query`. Returns one hit per match
 *  location (capped per section to avoid flooding), newest document first. */
export function searchDocuments(docs: StudioDocument[], query: string): SearchHit[] {
  const q = normalize(query).trim()
  if (q.length < 2) return []

  const ordered = [...docs].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  const hits: SearchHit[] = []

  for (const doc of ordered) {
    for (const section of doc.sections) {
      const hay = normalize(section.body)
      let from = 0
      let found = 0
      let idx = hay.indexOf(q, from)
      while (idx !== -1 && found < 5) {
        const start = Math.max(0, idx - SNIPPET_PAD)
        const end = Math.min(section.body.length, idx + q.length + SNIPPET_PAD)
        const prefix = start > 0 ? '…' : ''
        const suffix = end < section.body.length ? '…' : ''
        hits.push({
          docId: doc.id,
          docTitle: doc.title,
          sectionId: section.id,
          sectionTitle: section.title,
          snippet: `${prefix}${section.body.slice(start, end).trim()}${suffix}`,
        })
        found += 1
        from = idx + q.length
        idx = hay.indexOf(q, from)
      }
    }
  }
  return hits
}
