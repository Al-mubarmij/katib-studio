/**
 * Katib core — LINEAGE: the link between a piece of research and the part of the
 * manuscript that rests on it (roadmap Phase 3, "where each fact came from"; ADR 0008
 * — it ships with its complement, cautious paste-based Material↔Section attribution).
 *
 * A Material already exists as a first-class linked SIBLING of the draft (document.ts).
 * What was missing is the LINK itself: which section a given material actually feeds.
 * That is all this file adds — a plain many-to-many join between a `MaterialItem.id`
 * and a `Section.id`, kept on the document so it travels with the writing through save,
 * version history, `.ktb` export/import and duplication.
 *
 * WRITER LANGUAGE (the UI never says "lineage" or "provenance"): a section is "linked"
 * to a "source", and the Outline's Source column shows which parts rest on one (ADR 0250).
 *
 * TWO RULES THAT KEEP IT HONEST
 *  1. PRESENCE, NEVER A VERDICT. A link answers "is there a source behind this?" and
 *     nothing else. It is not a score, not a percentage, not a colour (ADR 0004): a
 *     section with no link is not "bad" — an opinion paragraph SHOULD rest on nothing.
 *  2. NOTHING IS SILENTLY PRUNED. Removing a section or a material never deletes the
 *     links pointing at it — a removed section sits in the Cuts tray and can come back,
 *     and its links come back with it. Readers resolve links against the LIVE document
 *     instead, so a dangling link simply shows nowhere until its other end returns.
 *
 * PURE: no clock, no ids of its own, no storage, no DOM. Timestamps and ids are injected
 * (the same contract takes.ts uses), so every rule here is deterministic and testable.
 */
import { type MaterialItem, type Section, type StudioDocument } from './document'
import { similarity } from './matcher'

/** One link: this material feeds this section. */
export interface Lineage {
  id: string
  /** The `MaterialItem.id` the writer linked to this section, manually or from a paste match. */
  materialId: string
  /** The `Section.id` that rests on it; current scope has no source-span or written-range end. */
  sectionId: string
  /** The writer's own word about the link, if they gave one. Never required. */
  note?: string
  createdAt: string // ISO
}

/** The clock + id a new link is stamped with (injected — this file mints nothing). */
export interface LinkStamp {
  id: string
  now: string // ISO
  note?: string
}

/** The links filed on a document. A missing field reads as none (older documents). */
export function documentLinks(doc: StudioDocument): Lineage[] {
  return doc.links ?? []
}

/** Every link into one section, in the order they were made. */
export function linksForSection(links: readonly Lineage[], sectionId: string): Lineage[] {
  return links.filter((l) => l.sectionId === sectionId)
}

/** Every link out of one material, in the order they were made. */
export function linksForMaterial(links: readonly Lineage[], materialId: string): Lineage[] {
  return links.filter((l) => l.materialId === materialId)
}

/** Is this exact pair already linked? (A pair is linked once — see `addLink`.) */
export function hasLink(links: readonly Lineage[], materialId: string, sectionId: string): boolean {
  return links.some((l) => l.materialId === materialId && l.sectionId === sectionId)
}

/** Build a link from a material/section pair and an injected stamp. */
export function makeLink(materialId: string, sectionId: string, stamp: LinkStamp): Lineage {
  const link: Lineage = { id: stamp.id, materialId, sectionId, createdAt: stamp.now }
  if (stamp.note !== undefined && stamp.note !== '') link.note = stamp.note
  return link
}

/**
 * Add a link. A pair is linked ONCE: linking the same material to the same section
 * again returns the SAME array, so a second paste matching the same material never stacks up
 * duplicates (and never lands a hollow undo step — the app layer drops a no-op).
 */
export function addLink(links: readonly Lineage[], link: Lineage): Lineage[] {
  if (hasLink(links, link.materialId, link.sectionId)) return links as Lineage[]
  return [...links, link]
}

/** Remove one link by id. Returns the SAME array (a no-op) when the id is unknown. */
export function removeLink(links: readonly Lineage[], id: string): Lineage[] {
  if (!links.some((l) => l.id === id)) return links as Lineage[]
  return links.filter((l) => l.id !== id)
}

/* ---- document-level operations ------------------------------------------ */
/* Each returns the SAME document reference when nothing changed — the `applyEdit`
 * contract in the app layer, which drops a no-op instead of marking the manuscript
 * dirty and recording an undo step for nothing. */

/**
 * Link a material to a section. Refuses (returns the same doc) when either end is not
 * in this document, or when the pair is already linked — a link must always have two
 * real ends, so a stale id can never mint a link into thin air.
 */
export function linkMaterialToSection(
  doc: StudioDocument,
  materialId: string,
  sectionId: string,
  stamp: LinkStamp,
): StudioDocument {
  const hasMaterial = (doc.materials ?? []).some((m) => m.id === materialId)
  const hasSection = doc.sections.some((s) => s.id === sectionId)
  if (!hasMaterial || !hasSection) return doc
  const links = documentLinks(doc)
  const next = addLink(links, makeLink(materialId, sectionId, stamp))
  return next === links ? doc : { ...doc, links: next }
}

/** Take one link off the document ("this section doesn't rest on that source after all"). */
export function unlinkFromDocument(doc: StudioDocument, linkId: string): StudioDocument {
  const links = documentLinks(doc)
  const next = removeLink(links, linkId)
  return next === links ? doc : { ...doc, links: next }
}

/** Move every coarse link owned by one Section out with that Section. */
export function removeLinksForSection(doc: StudioDocument, sectionId: string): StudioDocument {
  const links = documentLinks(doc).filter((link) => link.sectionId !== sectionId)
  if (links.length === documentLinks(doc).length) return doc
  const next: StudioDocument = { ...doc, links }
  if (links.length === 0) delete next.links
  return next
}

/** Restore coarse links atomically; any owner/id/pair conflict leaves the document unchanged. */
export function restoreLinks(doc: StudioDocument, sectionId: string, restoring: readonly Lineage[]): StudioDocument {
  if (restoring.length === 0 || !doc.sections.some((section) => section.id === sectionId)) return doc
  const ids = new Set(documentLinks(doc).map((link) => link.id))
  const pairs = new Set(documentLinks(doc).map((link) => `${link.materialId}\0${link.sectionId}`))
  if (restoring.some((link) =>
    link.sectionId !== sectionId || ids.has(link.id) || pairs.has(`${link.materialId}\0${link.sectionId}`) ||
    !(doc.materials ?? []).some((material) => material.id === link.materialId)
  )) return doc
  return { ...doc, links: [...documentLinks(doc), ...structuredClone([...restoring])] }
}

/* ---- reading a link from the live document ------------------------------ */

/**
 * The materials one section is linked to, in the document's own materials order —
 * what the section's "N sources" mark counts and what the Outline's Source column reads. Links
 * whose material is gone are skipped (never pruned, just not shown — see the file
 * header), and a material linked twice is still one material.
 */
export function linkedMaterialsFor(doc: StudioDocument, sectionId: string): MaterialItem[] {
  const wanted = new Set(linksForSection(documentLinks(doc), sectionId).map((l) => l.materialId))
  for (const link of doc.passageLinks ?? []) {
    if (
      link.manuscript.sectionId === sectionId && link.manuscript.state === 'attached' &&
      link.material.state === 'attached'
    ) wanted.add(link.material.materialId)
  }
  return (doc.materials ?? []).filter((m) => wanted.has(m.id))
}

/**
 * The sections one material feeds, in DOCUMENT ORDER — the "Linked to: …" line on a
 * material's card. Same posture as above: a link to a section that is gone (removed,
 * sitting in the Cuts tray) shows nowhere until the section comes back.
 */
export function linkedSectionsFor(doc: StudioDocument, materialId: string): Section[] {
  const wanted = new Set(linksForMaterial(documentLinks(doc), materialId).map((l) => l.sectionId))
  for (const link of doc.passageLinks ?? []) {
    if (
      link.material.materialId === materialId && link.material.state === 'attached' &&
      link.manuscript.state === 'attached'
    ) wanted.add(link.manuscript.sectionId)
  }
  return doc.sections.filter((s) => wanted.has(s.id))
}

/* ---- coverage ------------------------------------------------------------ */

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

/* ---- used and unused research (the other half of coverage) ---------------
 *
 * `coverageForDocument` above answers "does this section rest on a source?". This answers the
 * mirror question the research itself asks: "have I actually used this?" They are one
 * complementary pair and ship together (ADR 0008) — the same links read from the other
 * end, with no second record and no new data.
 *
 * The same two rules hold. It is PRESENCE, never a verdict: a source nobody has used
 * yet is not waste — half of research is the reading that stops you writing something
 * wrong — so the count is stated and never scored or coloured. And nothing is pruned:
 * a link into a section that is currently sitting in the Cuts tray simply does not
 * count as used until that section comes back.
 */

/** One material's answer to "has this been used?" — presence, never a judgement. */
export interface MaterialUsage {
  materialId: string
  /** The material's own title, so a list can name it without a second lookup. */
  title: string
  /** The live sections it feeds, de-duplicated across coarse and exact links. */
  sectionIds: string[]
  /** `sectionIds.length > 0`. Named so the reading code says what it means. */
  used: boolean
}

/** Every material, in the document's own order, plus the two honest totals. */
export interface DocumentMaterialUsage {
  materials: MaterialUsage[]
  used: number
  /** How many have not been used yet. NOT a failure count — see the note above. */
  unused: number
}

/**
 * Which research has made it into the writing, and which has not.
 *
 * Counts a material as used when a coarse Material↔Section link points at a section
 * that is still in the document, or when a fully attached exact passage link does —
 * exactly the union `coverageForDocument` takes, de-duplicated the same way, so the
 * two lists can never disagree about a single link.
 */
export function materialUsageForDocument(doc: StudioDocument): DocumentMaterialUsage {
  const live = new Set(doc.sections.map((section) => section.id))
  const byId = new Map((doc.materials ?? []).map((material) => [material.id, [] as string[]]))
  const note = (materialId: string, sectionId: string): void => {
    if (!live.has(sectionId)) return
    const bucket = byId.get(materialId)
    if (!bucket || bucket.includes(sectionId)) return
    bucket.push(sectionId)
  }
  for (const link of documentLinks(doc)) note(link.materialId, link.sectionId)
  for (const link of doc.passageLinks ?? []) {
    if (link.material.state !== 'attached' || link.manuscript.state !== 'attached') continue
    note(link.material.materialId, link.manuscript.sectionId)
  }
  const materials: MaterialUsage[] = (doc.materials ?? []).map((material) => {
    const sectionIds = byId.get(material.id) ?? []
    return {
      materialId: material.id,
      title: material.title,
      sectionIds,
      used: sectionIds.length > 0,
    }
  })
  const used = materials.filter((entry) => entry.used).length
  return { materials, used, unused: materials.length - used }
}

/* ---- the silent capture on paste ---------------------------------------- */

/**
 * How much pasted text has to be before it is worth recognising. Below this, a match
 * does not support an association — every document contains "the same" five characters
 * — and a wrong link is worse than no link. About four or five words.
 */
export const PASTE_MIN_CHARS = 24

/**
 * How close a paste has to be to a material's text to count as a cautious match, when it
 * is not word-for-word. Deliberately the same 0.6 the re-anchoring matcher uses
 * (`SIMILARITY_THRESHOLD`, matcher.ts): one number, one meaning across the studio —
 * "this is the same passage, lightly edited". Above it, a typo fix or a trimmed comma
 * still matches; below it, two different passages about the same subject do not.
 */
export const PASTE_SIMILARITY_THRESHOLD = 0.6

/** How a paste text match was recognised. `contained` is exact text containment, not origin; `similar` is heuristic. */
export type PasteMatchKind = 'contained' | 'similar'

export interface PasteMatch {
  materialId: string
  how: PasteMatchKind
  /** Sørensen–Dice similarity of the paste to the whole material body, in [0,1]. */
  score: number
}

/** Lowercase, whitespace collapsed, trimmed — the form both sides are compared in. */
function normalizeForMatch(text: string): string {
  return text.toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * PASTE-BASED MATERIAL ATTRIBUTION — a cautious Material↔Section association.
 *
 * Browsers do not tell a page where a paste came from (there is no reliable clipboard
 * origin), so this cannot establish where clipboard text came from. Instead it compares
 * pasted text with this document's Materials and, when there is a match, proposes only
 * the section-level Material↔Section association.
 *
 *  (a) CONTAINED — the material's text holds the pasted words. Exact text containment,
 *      not proof of origin. It catches the common case where a writer copies a sentence
 *      or two out of a long
 *      source, so the paste is a FRAGMENT of the material, which is why a plain
 *      similarity score alone would miss it (a sentence scores low against 500 words).
 *  (b) SIMILAR   — otherwise, Dice similarity to the whole material at or above
 *      `PASTE_SIMILARITY_THRESHOLD`. This catches the other real case: pasting a whole
 *      short material and tidying it as it lands.
 *
 * Contained always beats similar; within a kind the higher score wins, and a tie keeps
 * the earlier material (so the answer is deterministic). Among several materials that
 * all contain the paste, the highest score is the SHORTEST one — the most specific
 * matching Material rather than the fattest.
 *
 * NO MATCH IS A REAL ANSWER: text the writer typed, or pasted from outside the studio,
 * matches nothing and links nothing. A false association would make the record less useful.
 */
export function matchPastedText(
  materials: readonly MaterialItem[],
  pasted: string,
  opts: { minChars?: number; threshold?: number } = {},
): PasteMatch | null {
  const minChars = opts.minChars ?? PASTE_MIN_CHARS
  const threshold = opts.threshold ?? PASTE_SIMILARITY_THRESHOLD
  const needle = normalizeForMatch(pasted)
  if (needle.length < minChars) return null

  let best: PasteMatch | null = null
  for (const material of materials) {
    const hay = normalizeForMatch(material.body)
    if (hay.length === 0) continue
    const how: PasteMatchKind = hay.includes(needle) ? 'contained' : 'similar'
    const score = similarity(hay, needle)
    if (how === 'similar' && score < threshold) continue
    if (best === null) {
      best = { materialId: material.id, how, score }
      continue
    }
    if (best.how === 'contained' && how === 'similar') continue
    if (best.how === 'similar' && how === 'contained') {
      best = { materialId: material.id, how, score }
      continue
    }
    if (score > best.score) best = { materialId: material.id, how, score }
  }
  return best
}

/* ---- carrying links through a copy or an import ------------------------- */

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
