/**
 * Every act on a material: adding one, its words and sources, what the writing links to in it and what is
 * marked in it. A file by itself so that it is fetched with the project, never at the start (ADR 0129).
 * Pure, as `document.ts` is.
 */
import { isValidIsoTimestamp, sourcesOf, type MarkedPassage, type MaterialFile, type MaterialItem, type MaterialPassageLink, type MaterialRangeAnchor, type MaterialSource, type RangeAnchor, type StudioDocument } from './document'
import { withoutSourceNeeds } from './sourceNeeds'
import { captureDurableTextRange, reanchorDurableTextRange, reattachDurableTextRange, type DurableTextRange } from './textRange'

const newId = () => crypto.randomUUID()

export interface MaterialPassageLinkStamp {
  linkId: string
  materialAnchorId: string
  manuscriptAnchorId: string
  now: string
}

function sameCapturedRange(a: DurableTextRange, b: DurableTextRange): boolean {
  return a.start === b.start && a.end === b.end && a.quote === b.quote
}

export function addMaterialPassageLink(
  doc: StudioDocument,
  materialId: string,
  materialStart: number,
  materialEnd: number,
  sectionId: string,
  manuscriptStart: number,
  manuscriptEnd: number,
  stamp: MaterialPassageLinkStamp,
): StudioDocument {
  const material = (doc.materials ?? []).find((candidate) => candidate.id === materialId)
  const section = doc.sections.find((candidate) => candidate.id === sectionId)
  const materialAnchor = material
    ? captureDurableTextRange(material.body, materialStart, materialEnd, stamp.materialAnchorId)
    : null
  const manuscriptAnchor = section
    ? captureDurableTextRange(section.body, manuscriptStart, manuscriptEnd, stamp.manuscriptAnchorId)
    : null
  const ownedIds = new Set((doc.passageLinks ?? []).flatMap((link) => [link.id, link.material.id, link.manuscript.id]))
  if (
    !material || !section || !materialAnchor || !manuscriptAnchor ||
    !stamp.linkId.trim() || !isValidIsoTimestamp(stamp.now) ||
    ownedIds.has(stamp.linkId) || ownedIds.has(stamp.materialAnchorId) || ownedIds.has(stamp.manuscriptAnchorId)
  ) return doc
  const materialOwned: MaterialRangeAnchor = { ...materialAnchor, materialId }
  const manuscriptOwned: RangeAnchor = { ...manuscriptAnchor, sectionId }
  if ((doc.passageLinks ?? []).some((link) =>
    link.material.materialId === materialId && link.manuscript.sectionId === sectionId &&
    sameCapturedRange(link.material, materialOwned) && sameCapturedRange(link.manuscript, manuscriptOwned)
  )) return doc
  const link: MaterialPassageLink = {
    id: stamp.linkId,
    material: materialOwned,
    manuscript: manuscriptOwned,
    createdAt: stamp.now,
  }
  return answered({ ...doc, passageLinks: [...(doc.passageLinks ?? []), link] }, manuscriptOwned)
}

/** The document with the marks that asked for a source at these words taken off: one is linked
 *  there now (ADR 0257 VD-15). */
const answered = (doc: StudioDocument, { sectionId, start, end }: Pick<RangeAnchor, 'sectionId' | 'start' | 'end'>): StudioDocument => ({
  ...doc,
  sections: doc.sections.map((section) => (section.id === sectionId ? withoutSourceNeeds(section, start, end) : section)),
})

export function removeMaterialPassageLink(doc: StudioDocument, linkId: string): StudioDocument {
  if (!(doc.passageLinks ?? []).some((link) => link.id === linkId)) return doc
  const passageLinks = (doc.passageLinks ?? []).filter((link) => link.id !== linkId)
  const next: StudioDocument = { ...doc, passageLinks }
  if (passageLinks.length === 0) delete next.passageLinks
  return next
}

export function reanchorPassageLinksForMaterial(
  doc: StudioDocument,
  materialId: string,
  nextBody: string,
): StudioDocument {
  let changed = false
  const passageLinks = (doc.passageLinks ?? []).map((link) => {
    if (link.material.materialId !== materialId) return link
    const material = { ...reanchorDurableTextRange(link.material, nextBody), materialId }
    if (JSON.stringify(material) === JSON.stringify(link.material)) return link
    changed = true
    return { ...link, material }
  })
  return changed ? { ...doc, passageLinks } : doc
}

export function reattachMaterialPassageEndpoint(
  doc: StudioDocument,
  linkId: string,
  endpoint: 'material' | 'manuscript',
  ownerId: string,
  start: number,
  end: number,
): StudioDocument {
  const ownerText = endpoint === 'material'
    ? (doc.materials ?? []).find((item) => item.id === ownerId)?.body
    : doc.sections.find((item) => item.id === ownerId)?.body
  if (ownerText === undefined) return doc
  let changed = false
  const passageLinks = (doc.passageLinks ?? []).map((link) => {
    if (link.id !== linkId) return link
    const anchor = link[endpoint]
    const storedOwner = endpoint === 'material' ? link.material.materialId : link.manuscript.sectionId
    if (storedOwner !== ownerId) return link
    const pinned = reattachDurableTextRange(anchor, ownerText, start, end)
    if (!pinned) return link
    changed = true
    return endpoint === 'material'
      ? { ...link, material: { ...pinned, materialId: ownerId } }
      : { ...link, manuscript: { ...pinned, sectionId: ownerId } }
  })
  if (!changed) return doc
  const next = { ...doc, passageLinks }
  return endpoint === 'manuscript' ? answered(next, { sectionId: ownerId, start, end }) : next
}

/* ---- a passage marked with keywords (ADR 0228) -------------------------------- */

/** The ids and the clock a mark needs, minted by the caller — this module stays pure. */
export interface MarkedPassageStamp {
  passageId: string
  anchorId: string
  now: string
}

/**
 * Mark a passage of one Material with a keyword, or add the keyword to the mark that
 * already covers those exact words. Returns the same document when the words cannot be
 * captured, when the keyword is blank, or when the passage already carries it.
 *
 * A keyword is stored trimmed and compared exactly, the same rule
 * `toggleSectionThread` uses for a section's own keywords.
 */
export function markPassage(
  doc: StudioDocument,
  materialId: string,
  start: number,
  end: number,
  keyword: string,
  stamp: MarkedPassageStamp,
): StudioDocument {
  const word = keyword.trim()
  const material = (doc.materials ?? []).find((candidate) => candidate.id === materialId)
  const anchor = material ? captureDurableTextRange(material.body, start, end, stamp.anchorId) : null
  if (!word || !material || !anchor || !stamp.passageId.trim() || !isValidIsoTimestamp(stamp.now)) return doc
  const owned: MaterialRangeAnchor = { ...anchor, materialId }
  const marked = doc.markedPassages ?? []
  const existing = marked.find(
    (passage) => passage.material.materialId === materialId && sameCapturedRange(passage.material, owned),
  )
  if (existing) {
    if (existing.keywords.includes(word)) return doc
    return {
      ...doc,
      markedPassages: marked.map((passage) =>
        passage === existing ? { ...passage, keywords: [...passage.keywords, word] } : passage,
      ),
    }
  }
  const ownedIds = new Set(marked.flatMap((passage) => [passage.id, passage.material.id]))
  if (ownedIds.has(stamp.passageId) || ownedIds.has(stamp.anchorId)) return doc
  const passage: MarkedPassage = {
    id: stamp.passageId,
    material: owned,
    keywords: [word],
    createdAt: stamp.now,
  }
  return { ...doc, markedPassages: [...marked, passage] }
}

/**
 * Take one keyword off a marked passage. The last keyword takes the record with it: a
 * mark with no keyword points at words for no stated reason, and the residue-free rule
 * every optional field here follows deletes the key when nothing is left.
 */
export function unmarkPassage(doc: StudioDocument, passageId: string, keyword: string): StudioDocument {
  const marked = doc.markedPassages ?? []
  const target = marked.find((passage) => passage.id === passageId)
  if (!target || !target.keywords.includes(keyword)) return doc
  const kept = target.keywords.filter((word) => word !== keyword)
  const markedPassages = kept.length === 0
    ? marked.filter((passage) => passage.id !== passageId)
    : marked.map((passage) => (passage.id === passageId ? { ...passage, keywords: kept } : passage))
  const next: StudioDocument = { ...doc, markedPassages }
  if (markedPassages.length === 0) delete next.markedPassages
  return next
}

export const markedPassagesForMaterial = (doc: StudioDocument, materialId: string): MarkedPassage[] =>
  (doc.markedPassages ?? []).filter((passage) => passage.material.materialId === materialId)

/** Re-pin every mark on one Material after its body was retyped — the twin of
 *  `reanchorPassageLinksForMaterial`, called from the same place. */
export function reanchorMarkedPassagesForMaterial(
  doc: StudioDocument,
  materialId: string,
  nextBody: string,
): StudioDocument {
  let changed = false
  const markedPassages = (doc.markedPassages ?? []).map((passage) => {
    if (passage.material.materialId !== materialId) return passage
    const material = { ...reanchorDurableTextRange(passage.material, nextBody), materialId }
    if (JSON.stringify(material) === JSON.stringify(passage.material)) return passage
    changed = true
    return { ...passage, material }
  })
  return changed ? { ...doc, markedPassages } : doc
}

/** A fresh empty material with a stable id — for "add a material". */
export function blankMaterial(): MaterialItem {
  return { id: newId(), title: '', sources: [], body: '' }
}

/** A fresh empty source row with a stable id — for "add a source". */
export function blankMaterialSource(): MaterialSource {
  return { id: newId(), text: '' }
}

/** Append `item` to the document's materials. Returns a new doc. */
export function addMaterial(doc: StudioDocument, item: MaterialItem): StudioDocument {
  return { ...doc, materials: [...(doc.materials ?? []), item] }
}

/** Patch a material's fields. Returns the same doc reference if nothing matched. */
export function updateMaterial(
  doc: StudioDocument,
  id: string,
  patch: { title?: string; sources?: MaterialSource[]; body?: string; file?: MaterialFile; address?: string; kind?: string },
): StudioDocument {
  const materials = doc.materials ?? []
  let changed = false
  const next = materials.map((m) => {
    if (m.id !== id) return m
    changed = true
    return { ...m, ...patch }
  })
  if (!changed) return doc
  const updated = { ...doc, materials: next }
  if (patch.body === undefined) return updated
  // Both records anchored into this body move together: the links, and the marks a
  // writer made before any draft existed (ADR 0228).
  return reanchorMarkedPassagesForMaterial(
    reanchorPassageLinksForMaterial(updated, id, patch.body),
    id,
    patch.body,
  )
}

/* ---- one material's sources: add, edit, remove, reorder ------------------------
 * Four pure ops rather than one `updateMaterial(id, { sources })` call from the UI, for
 * the same reason the section helpers exist: the rule for each act lives once, here,
 * where a test can reach it, instead of being rebuilt inside a component. Each returns
 * the SAME doc reference when it changes nothing, which is what lets the provider skip
 * an empty undo step.
 */

function withSources(
  doc: StudioDocument,
  materialId: string,
  next: (sources: readonly MaterialSource[]) => MaterialSource[] | null,
): StudioDocument {
  const materials = doc.materials ?? []
  const material = materials.find((m) => m.id === materialId)
  if (!material) return doc
  const replacement = next(sourcesOf(material))
  if (replacement === null) return doc
  return {
    ...doc,
    materials: materials.map((m) => (m.id === materialId ? { ...m, sources: replacement } : m)),
  }
}

/** Append one empty source row to a material. Returns the new row's id, or null. */
export function addMaterialSource(
  doc: StudioDocument,
  materialId: string,
  source: MaterialSource,
): StudioDocument {
  return withSources(doc, materialId, (sources) => [...sources, source])
}

/** Rewrite one source row's text. */
export function updateMaterialSource(
  doc: StudioDocument,
  materialId: string,
  sourceId: string,
  text: string,
): StudioDocument {
  return withSources(doc, materialId, (sources) => {
    if (!sources.some((source) => source.id === sourceId)) return null
    return sources.map((source) => (source.id === sourceId ? { ...source, text } : source))
  })
}

/** Take one source row off a material. */
export function removeMaterialSource(
  doc: StudioDocument,
  materialId: string,
  sourceId: string,
): StudioDocument {
  return withSources(doc, materialId, (sources) => {
    if (!sources.some((source) => source.id === sourceId)) return null
    return sources.filter((source) => source.id !== sourceId)
  })
}

/**
 * Move one source row by `delta` places (−1 up, +1 down). Clamped rather than wrapped:
 * pressing Up on the first row does nothing and returns the same doc, so the control
 * can be disabled from the same fact rather than from a second rule.
 */
export function moveMaterialSource(
  doc: StudioDocument,
  materialId: string,
  sourceId: string,
  delta: number,
): StudioDocument {
  return withSources(doc, materialId, (sources) => {
    const from = sources.findIndex((source) => source.id === sourceId)
    if (from === -1) return null
    const to = from + delta
    if (to < 0 || to >= sources.length) return null
    const next = [...sources]
    const [moved] = next.splice(from, 1)
    if (moved === undefined) return null
    next.splice(to, 0, moved)
    return next
  })
}
