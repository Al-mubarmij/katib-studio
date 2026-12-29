/**
 * New ids for what a copy owns, and its references pointed at the copy's own parts: what Duplicate and a
 * project file read into the studio both do. Fetched with the code that reads a file, never at the start
 * (ADR 0129).
 */
import type { StudioDocument } from './document'
import type { Deliverables } from './documentDeliverables'
import type { FindingDismissal } from './findingDismissals'
import type { Lineage } from './lineage'
import type { Packaging, PackagingOption } from './packaging'

/**
 * Re-point a set of links at re-keyed sections, with re-keyed link ids. Both mappers
 * take the OLD id and answer with the new one, and both must be memoized by the caller
 * (the same old id must always give the same new one), so a document and its version
 * snapshots stay consistent with each other.
 *
 * Material ids are NOT remapped: a copy and an import both carry each material's own id
 * through unchanged, so the material end of every link is still correct.
 *
 * This exists because the ids on the OTHER end move: `duplicateDocument` mints a fresh
 * id for every section, and a `.ktb` import re-keys the whole tree so it can only ever
 * ADD. Without this the links would quietly point at sections that no longer exist —
 * exactly the silent loss ADR 0011 was written against.
 */
export function remapLineage(
  links: readonly Lineage[],
  mapSectionId: (oldId: string) => string,
  mapLinkId: (oldId: string) => string,
): Lineage[] {
  return links.map((l) => ({ ...l, id: mapLinkId(l.id), sectionId: mapSectionId(l.sectionId) }))
}

/**
 * Re-mint a packaging record's owned ids and re-point its section references — the
 * move a document Duplicate makes.
 *
 * Both halves matter and for different reasons. The option ids are reminted because
 * a copy shares no id with its source, and the PRIMARY marks are re-pointed to the
 * copy's own options so the chosen line stays chosen. The chapter labels are re-keyed
 * through the copy's section map, because a label keyed by a section that is not in
 * this document would silently stop showing.
 */
export function remapPackaging(
  packaging: Packaging,
  mapOptionId: (oldId: string) => string,
  mapSectionId: (sectionId: string) => string,
): Packaging {
  const ids = new Map<string, string>()
  const remap = (options: readonly PackagingOption[]): PackagingOption[] =>
    options.map((option) => {
      const id = mapOptionId(option.id)
      ids.set(option.id, id)
      return { ...option, id }
    })
  const titles = remap(packaging.titles)
  const thumbnailTexts = remap(packaging.thumbnailTexts)
  const next: Packaging = {
    titles,
    thumbnailTexts,
    description: packaging.description,
    tags: packaging.tags,
    pinnedComment: packaging.pinnedComment,
  }
  const primaryTitleId = packaging.primaryTitleId && ids.get(packaging.primaryTitleId)
  if (primaryTitleId) next.primaryTitleId = primaryTitleId
  const primaryThumbnailTextId =
    packaging.primaryThumbnailTextId && ids.get(packaging.primaryThumbnailTextId)
  if (primaryThumbnailTextId) next.primaryThumbnailTextId = primaryThumbnailTextId
  if (packaging.chapterLabels) {
    const labels: Record<string, string> = {}
    for (const [sectionId, label] of Object.entries(packaging.chapterLabels)) {
      labels[mapSectionId(sectionId)] = label
    }
    next.chapterLabels = labels
  }
  // Sponsor fields (P5, ADR 0080) key by the profile's own static field id, not by a
  // section or option id that a duplicate remints — carried through unchanged, the same
  // way `Brief.fields` needs no remap at all.
  if (packaging.sponsor) next.sponsor = packaging.sponsor
  // The premiere moment is a plain fact with no id and no section behind it, so a copy
  // carries it unchanged — named here only because this function builds a fresh record.
  if (packaging.premiereAt) next.premiereAt = packaging.premiereAt
  return next
}

/* ---- duplication ------------------------------------------------------------
 *
 * Re-mint the record's owned ids and re-point its section references — the move a
 * document Duplicate and a `.ktb` import both make. Both halves matter: a copy shares
 * no id with its source, and a row keyed by a section that is not in this document
 * would silently stop showing.
 */
export function remapDeliverables(
  deliverables: Deliverables,
  mapOwnedId: (oldId: string) => string,
  mapSectionId: (sectionId: string) => string,
): Deliverables {
  const next: Deliverables = {}
  const remapKeyed = <T>(map: Record<string, T> | undefined): Record<string, T> | undefined => {
    if (!map) return undefined
    const out: Record<string, T> = {}
    for (const [sectionId, value] of Object.entries(map)) out[mapSectionId(sectionId)] = value
    return out
  }
  const shorts = remapKeyed(deliverables.shorts)
  if (shorts) next.shorts = shorts
  // The teaser owns no id and points at no section — it is one fact about the whole
  // document — so a copy carries it across unchanged. It still has to be NAMED here:
  // this function builds a fresh record, so a field nobody copies is a field a
  // Duplicate or a `.ktb` import silently drops.
  if (deliverables.teaser) next.teaser = { ...deliverables.teaser }
  if (deliverables.shots) {
    next.shots = deliverables.shots.map((row) => ({
      ...structuredClone(row),
      id: mapOwnedId(row.id),
      anchor: {
        ...row.anchor,
        id: mapOwnedId(row.anchor.id),
        sectionId: mapSectionId(row.anchor.sectionId),
      },
    }))
  }
  if (deliverables.screenNotes) {
    next.screenNotes = deliverables.screenNotes.map((note) => ({
      ...structuredClone(note),
      id: mapOwnedId(note.id),
      anchor: {
        ...note.anchor,
        id: mapOwnedId(note.anchor.id),
        sectionId: mapSectionId(note.anchor.sectionId),
      },
    }))
  }
  if (deliverables.doNotTranslate) {
    next.doNotTranslate = deliverables.doNotTranslate.map((mark) => ({
      ...structuredClone(mark),
      id: mapOwnedId(mark.id),
      anchor: {
        ...mark.anchor,
        id: mapOwnedId(mark.anchor.id),
        sectionId: mapSectionId(mark.anchor.sectionId),
      },
    }))
  }
  if (deliverables.terms) {
    // Re-mint the term id AND, where the term is anchored (ADR 0073), its anchor id and
    // section — a copy shares no id with its source and re-points at the copy's own
    // section, exactly like every other anchored kind above.
    next.terms = deliverables.terms.map((term) =>
      term.anchor
        ? {
            ...structuredClone(term),
            id: mapOwnedId(term.id),
            anchor: {
              ...term.anchor,
              id: mapOwnedId(term.anchor.id),
              sectionId: mapSectionId(term.anchor.sectionId),
            },
          }
        : { ...term, id: mapOwnedId(term.id) },
    )
  }
  return next
}

/** Pairs of ids at the same place of a page and of its copy. */
function pairs(was: unknown, is: unknown, into: Map<string, string>): void {
  if (typeof was !== 'object' || was === null || typeof is !== 'object' || is === null) return
  if (Array.isArray(was) && Array.isArray(is)) return was.length === is.length ? was.forEach((one, at) => pairs(one, is[at], into)) : undefined
  const [from, to] = [was as Record<string, unknown>, is as Record<string, unknown>]
  if (typeof from.id === 'string' && typeof to.id === 'string') into.set(from.id, to.id)
  for (const key of Object.keys(from)) if (key in to) pairs(from[key], to[key], into)
}
/** The judgements of a page on a copy of it, whose parts have ids of their own. */
export function ignoredOnCopy(doc: StudioDocument, copy: StudioDocument): FindingDismissal[] {
  const ids = new Map<string, string>()
  for (const key of ['sections', 'packaging', 'deliverables', 'translations'] as const) pairs(doc[key], copy[key], ids)
  return (doc.dismissedFindings ?? []).map((one) => (one.sectionId === undefined ? one : { ...one, sectionId: one.sectionId.replace(/[^.:]+/g, (id) => ids.get(id) ?? id) }))
}
