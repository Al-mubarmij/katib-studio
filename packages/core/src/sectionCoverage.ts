/**
 * Which parts of a page rest on a source (ADR 0038). Fetched with the Outline that lists them, never at the
 * start (ADR 0129).
 */
import type { StudioDocument } from './document'
import { documentLinks } from './lineage'

/** One section's answer to "does this rest on a source?" — presence, never a score. */
export interface SectionCoverage {
  sectionId: string
  title: string
  /** The Format slot this section came from, if it has one (for the Outline's role mark). */
  role?: string
  /** The materials behind it, de-duplicated and resolved against the live document. */
  materialIds: string[]
  /** `materialIds.length > 0`. Named so the reading code says what it means. */
  linked: boolean
}

/** The whole document's coverage, in document order, plus the two honest totals. */
export interface DocumentCoverage {
  sections: SectionCoverage[]
  /** How many sections have at least one live source behind them. */
  linked: number
  /** How many rest on nothing. NOT a failure count — see rule 1 in the file header. */
  unlinked: number
}

/**
 * Which parts of the piece rest on a source, and which don't. Every section is here, in
 * order, whether or not anything is linked to it. The Outline shows the whole page by
 * default; its filter (All sections · Linked to a source · No source linked, ADR 0250)
 * narrows the rows only when the writer picks it, with no count and no colour on the
 * choice, so it is the writer's view of the page and never a list of "problems".
 */
export function coverageForDocument(doc: StudioDocument): DocumentCoverage {
  const live = new Set((doc.materials ?? []).map((m) => m.id))
  const byId = new Map(doc.sections.map((s) => [s.id, [] as string[]]))
  for (const link of documentLinks(doc)) {
    if (!live.has(link.materialId)) continue
    const bucket = byId.get(link.sectionId)
    if (!bucket || bucket.includes(link.materialId)) continue
    bucket.push(link.materialId)
  }
  for (const link of doc.passageLinks ?? []) {
    if (link.material.state !== 'attached' || link.manuscript.state !== 'attached') continue
    if (!live.has(link.material.materialId)) continue
    const bucket = byId.get(link.manuscript.sectionId)
    if (!bucket || bucket.includes(link.material.materialId)) continue
    bucket.push(link.material.materialId)
  }
  const sections: SectionCoverage[] = doc.sections.map((s) => {
    const materialIds = byId.get(s.id) ?? []
    const entry: SectionCoverage = {
      sectionId: s.id,
      title: s.title,
      materialIds,
      linked: materialIds.length > 0,
    }
    if (s.role !== undefined) entry.role = s.role
    return entry
  })
  const linked = sections.filter((s) => s.linked).length
  return { sections, linked, unlinked: sections.length - linked }
}
