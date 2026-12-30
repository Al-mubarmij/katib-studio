/**
 * A copy of a document, with ids of its own. A file by itself so that it is fetched with the act that
 * makes one, never at the start (ADR 0129).
 */
import type { BreathMark } from './breathMarks'
import { briefOf } from './brief'
import { answerMovedTo, type HeldBeat, type KeptPromise, type MaterialPassageLink, type RangeComment, type Section, type SectionLink, type StoryPromise, type StudioDocument } from './document'
import { deliverablesOf } from './documentDeliverables'
import { usualOnCopy } from './lastDay'
import { standingFor } from './lineUp'
import { ignoredOnCopy, remapDeliverables, remapLineage, remapPackaging } from './newIds'
import { packagingOf } from './packaging'

const newId = () => crypto.randomUUID()

export interface DuplicateDocumentOptions {
  /** ISO timestamp for the copy's createdAt/updatedAt. Injected so the function stays deterministic for tests. */
  now: string
  /** The copy's fresh top-level id. Injected (mirrors how `createDocument` injects `now`). */
  id: string
  /** Mints a fresh id for each copied section — every id is new (ADR 0011: a copy never shares ids with its source). */
  sectionId: () => string
  /**
   * Mints a fresh id for each copied Material↔Section link. Optional only so existing
   * callers keep working: left out, ids come from the same generator the rest of this
   * file uses. Pass one to keep a test deterministic.
   */
  linkId?: (oldId: string) => string
  /** Mints fresh ids for copied Promises, and what else the page owns. */
  ownedId?: () => string
  /** Remints a Held Beat id. Receives the old id so side records can share the map. */
  heldBeatId?: (oldId: string) => string
  /** Remints comment and range-anchor identities. */
  commentId?: (oldId: string) => string
  rangeAnchorId?: (oldId: string) => string
  passageLinkId?: (oldId: string) => string
  passageMaterialAnchorId?: (oldId: string) => string
  passageManuscriptAnchorId?: (oldId: string) => string
  /** Remints a breath mark's id (ADR 0091 piece 2). Receives the old id, like `heldBeatId`. */
  breathMarkId?: (oldId: string) => string
}

/**
 * Make a copy of a document — the familiar Finder / Word / Google Drive "Duplicate".
 * Returns a NEW document with brand-new ids (top-level AND every section, since ids
 * are stable from birth and must be unique — ADR 0011), its title suffixed "(copy)",
 * and everything else (formatId, status, notes, promises, section
 * title/body/role) carried over — nothing is lost.
 *
 * THE MATERIALS ARE THE PROJECT'S (ADR 0259 point 4): the copy's links, pictures and
 * answers name the same ones, and none is copied. A passage marked with a keyword is
 * marked in the material, for every page, so the copy brings no second mark.
 *
 * Every promise's setup/payoff pointer AND every Material↔Section link is re-pointed through
 * the SAME old-id → new-id map the sections were copied with, so a copy's promises and
 * links point at the copy's own sections instead of at the original's (which would leave
 * every one of them reading as "the section is gone").
 *
 * PURE: deep-copies `sections` and `promises` (new arrays + new objects)
 * and never mutates the input, so the source document is untouched.
 */
export function duplicateDocument(doc: StudioDocument, opts: DuplicateDocumentOptions): StudioDocument {
  const mintOwnedId = opts.ownedId ?? newId
  const idMap = new Map<string, string>()
  // When a part starts is in one episode's audio file, which the copy is not of.
  const sections: Section[] = doc.sections.map(({ cutAt: _cutAt, ...s }) => {
    const id = opts.sectionId()
    idMap.set(s.id, id)
    return { ...s, id }
  })
  // What a part calls back to, and what a row stands for, is the copy's own where it was copied (ADR 0262).
  sections.forEach((section, at) => (sections[at] = standingFor(section, (id) => idMap.get(id))))
  const promises: StoryPromise[] = (doc.promises ?? []).map((p) => {
    const next: StoryPromise = {
      ...p,
      id: mintOwnedId(),
      setupSectionId: idMap.get(p.setupSectionId) ?? p.setupSectionId,
    }
    if (p.payoffSectionId !== undefined) {
      next.payoffSectionId = idMap.get(p.payoffSectionId) ?? p.payoffSectionId
    }
    return next
  })
  // The foreign promises this document keeps travel with the copy, re-pointed at the
  // copy's own sections and with fresh ids, exactly as `promises` above: the copy is a
  // real document of the job, and a payoff it keeps is a payoff it keeps.
  const keptPromises: KeptPromise[] = (doc.keptPromises ?? []).map((row) => ({
    ...row,
    id: mintOwnedId(),
    payoffSectionId: idMap.get(row.payoffSectionId) ?? row.payoffSectionId,
  }))
  const heldBeats: HeldBeat[] = (doc.heldBeats ?? []).map((beat) => ({
    ...beat,
    id: opts.heldBeatId?.(beat.id) ?? mintOwnedId(),
    sectionId: idMap.get(beat.sectionId) ?? beat.sectionId,
  }))
  const comments: RangeComment[] = (doc.comments ?? []).map((comment) => ({
    ...answerMovedTo(structuredClone(comment), (id) => (comment.material ? id : (idMap.get(id) ?? id))),
    id: opts.commentId?.(comment.id) ?? mintOwnedId(),
    anchor: {
      ...comment.anchor,
      id: opts.rangeAnchorId?.(comment.anchor.id) ?? mintOwnedId(),
      sectionId: idMap.get(comment.anchor.sectionId) ?? comment.anchor.sectionId,
    },
  }))
  const breathMarks: BreathMark[] = (doc.breathMarks ?? []).map((mark) => ({
    ...mark,
    id: opts.breathMarkId?.(mark.id) ?? mintOwnedId(),
    sectionId: idMap.get(mark.sectionId) ?? mark.sectionId,
  }))
  const passageLinks: MaterialPassageLink[] = (doc.passageLinks ?? []).map((link) => ({
    ...structuredClone(link),
    id: opts.passageLinkId?.(link.id) ?? mintOwnedId(),
    material: {
      ...link.material,
      id: opts.passageMaterialAnchorId?.(link.material.id) ?? mintOwnedId(),
    },
    manuscript: {
      ...link.manuscript,
      id: opts.passageManuscriptAnchorId?.(link.manuscript.id) ?? mintOwnedId(),
      sectionId: idMap.get(link.manuscript.sectionId) ?? link.manuscript.sectionId,
    },
  }))
  // The Material↔Section links move the same way the promises above do: each one keeps the
  // material it points at and is re-pointed at the COPY's
  // section through the same map. Fresh link ids, because a copy shares no id
  // with its source; each old link is visited once, so a plain generator is enough.
  const mintLinkId = opts.linkId ?? newId
  const links = remapLineage(
    doc.links ?? [],
    (id) => idMap.get(id) ?? id,
    (oldId) => mintLinkId(oldId),
  )
  const title = doc.title ? `${doc.title} (copy)` : 'Untitled (copy)'
  const copy: StudioDocument = {
    id: opts.id,
    title,
    formatId: doc.formatId,
    status: doc.status,
    sections,
    notes: doc.notes,
    materials: [],
    promises,
    ancestry: {
      kind: 'duplicate',
      sourceDocumentId: doc.id,
      sourceTitle: doc.title,
      duplicatedAt: opts.now,
    },
    createdAt: opts.now,
    updatedAt: opts.now,
  }
  if (doc.projectId !== undefined) copy.projectId = doc.projectId
  if (doc.finalFor !== undefined) copy.finalFor = doc.finalFor
  // The copy of an episode is a new one: in its season, and at no stage and with no number yet.
  if (doc.season !== undefined) copy.season = doc.season
  // A set for the same room again, on a day of its own; and a night of the same set.
  if (doc.place !== undefined) copy.place = doc.place
  // The same people, on a day of its own.
  if (doc.goesTo !== undefined) copy.goesTo = doc.goesTo
  if (doc.leadsTo !== undefined) copy.leadsTo = doc.leadsTo
  if (doc.toldFrom !== undefined) copy.toldFrom = { ...doc.toldFrom }
  if (doc.picture !== undefined) copy.picture = doc.picture
  if (doc.episodeType !== undefined) copy.episodeType = doc.episodeType
  if (doc.guestIds !== undefined) copy.guestIds = [...doc.guestIds]
  if (doc.importRecord !== undefined) copy.importRecord = structuredClone(doc.importRecord)
  if (doc.beatSheet !== undefined) copy.beatSheet = [...doc.beatSheet]
  if (doc.scaffoldSheets !== undefined) copy.scaffoldSheets = structuredClone(doc.scaffoldSheets)
  // The four craft instruments travel with the copy (ADR 0187): a duplicate of a piece
  // was started by the same spark, under the same constraints, against the same obvious
  // takes, and carries the worries the writer had not settled yet. The worries own ids,
  // so they are reminted — two documents must never hold one worry's identity.
  if (doc.spark !== undefined) copy.spark = { ...doc.spark }
  if (doc.worries !== undefined) {
    // Worries own ids, so they are reminted through the same injected minter materials
    // and takes use — two documents must never hold one worry's identity.
    copy.worries = doc.worries.map((worry) => ({ ...worry, id: mintOwnedId() }))
  }
  if (doc.obviousTakes !== undefined) copy.obviousTakes = [...doc.obviousTakes]
  if (doc.constraints !== undefined) copy.constraints = structuredClone(doc.constraints)
  // A count's piles and examples travel whole, answers and all, pointing at the copy's own.
  if (doc.piles !== undefined || doc.counted !== undefined) {
    const ids = new Map<string, string>()
    const fresh = (old: string) => ids.get(old) ?? ids.set(old, mintOwnedId()).get(old)!
    copy.piles = (doc.piles ?? []).map((pile) => ({ ...pile, id: fresh(pile.id), ...(pile.follows === undefined ? {} : { follows: fresh(pile.follows) }) }))
    copy.counted = (doc.counted ?? []).map((one) => ({ ...one, id: fresh(one.id), pile: fresh(one.pile), ...(one.sameAs && { sameAs: fresh(one.sameAs) }), ...(one.apart && { apart: one.apart.map(fresh) }) }))
  }
  // The goal travels with the copy: a duplicate of an eight-minute script is still
  // aiming at eight minutes. It owns no ids, so there is nothing to remint.
  if (doc.target !== undefined) copy.target = { ...doc.target }
  // The brief travels with the copy: a duplicate of a script is still about the same
  // idea, for the same people. It owns no ids either.
  if (doc.brief !== undefined) copy.brief = { fields: { ...briefOf(doc).fields } }
  if (keptPromises.length > 0) copy.keptPromises = keptPromises
  if (doc.motifs?.length) copy.motifs = doc.motifs.map((motif) => ({ ...motif, id: mintOwnedId() }))
  if (heldBeats.length > 0) copy.heldBeats = heldBeats
  if (comments.length > 0) copy.comments = comments
  if (breathMarks.length > 0) copy.breathMarks = breathMarks
  if (passageLinks.length > 0) copy.passageLinks = passageLinks
  // Nothing linked, no key — a copy of an unlinked document is byte-identical to one
  // made before links existed (the same no-residue rule the field itself carries).
  if (links.length > 0) copy.links = links
  // Packaging travels with the writing it packages. Its option ids are reminted like
  // every other owned id (a copy shares none with its source), the PRIMARY marks are
  // re-pointed at the copy's own options, and the chapter labels move through the SAME
  // section map the promises and links use — otherwise every label would read as
  // belonging to a section that is not in this document.
  if (doc.packaging !== undefined) {
    copy.packaging = remapPackaging(
      packagingOf(doc),
      () => mintOwnedId(),
      (id) => idMap.get(id) ?? id,
    )
  }
  // The deliverables record travels for the same reason and through the same two maps:
  // its screen-note and anchor and term ids are reminted, and every section-keyed row —
  // the shot rows, the short plans, each screen note's anchor — is re-pointed at the
  // copy's own sections.
  if (doc.deliverables !== undefined) {
    copy.deliverables = remapDeliverables(
      deliverablesOf(doc),
      () => mintOwnedId(),
      (id) => idMap.get(id) ?? id,
    )
  }
  // The per-section birth records (ADR 0149) ride the SAME section map: each key moves to
  // the copy's own section, so a copy's links point at the copy's own sections. The source
  // pointer inside each record names the SCRIPT's section, and the duplicate descends from
  // the same script, so it carries unchanged. Residue-free: no links, no key.
  if (doc.sectionLinks !== undefined) {
    const remapped: Record<string, SectionLink> = {}
    for (const [sectionId, link] of Object.entries(doc.sectionLinks)) {
      remapped[idMap.get(sectionId) ?? sectionId] = { ...link }
    }
    if (Object.keys(remapped).length > 0) copy.sectionLinks = remapped
  }
  // Words that stand until a day stand on the copy too, with their usual ones. Last, since a text's place on
  // the copy is read from the copy.
  if (doc.usual?.length) {
    const usual = usualOnCopy(doc, copy, (id) => idMap.get(id) ?? id, mintOwnedId)
    if (usual.length > 0) copy.usual = usual
  }
  // What the writer said of its words is true of the same words here.
  if (doc.dismissedFindings?.length) copy.dismissedFindings = ignoredOnCopy(doc, copy)
  return copy
}
