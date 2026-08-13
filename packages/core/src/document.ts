/**
 * Katib core — the document model + pure operations (walking skeleton, ADR 0005).
 *
 * A document is one continuous piece made of ordered Sections (ADR 0003 — the Page
 * is one continuous editable document; the section list is a derived navigation
 * view over it, never a mode). IDs are stable from birth and survive edits/reorder
 * (ADR 0011 — the "one-way door"). Status is a plainly-labeled value, never a
 * colored score (ADR 0004).
 *
 * The functions below are PURE (no I/O, no clock unless a timestamp is passed in),
 * so they are trivially unit-testable and the state layer stays thin.
 */
import { remapLineage, type Lineage } from './lineage'
import { countWords, DEFAULT_WPM, runtimeMinutesForText, formatMinutes } from './runtime'
import { type Format } from './types'

/** A plainly-labeled status. The label IS the signal; rendering never carries meaning by colour alone (ADR 0004). */
export type DocStatus = 'draft' | 'revised' | 'final'

export const DOC_STATUSES: DocStatus[] = ['draft', 'revised', 'final']

export interface Section {
  id: string
  /** The Format structure-slot this section came from, e.g. 'hook' | 'cta'. Optional. */
  role?: string
  title: string
  /** The section's prose — one continuous editable field. */
  body: string
  /**
   * Named threads this section belongs to — a POV, a motif, a storyline. Each is a
   * plain label the writer can later "solo" to read just that lane. Optional so
   * documents saved before this field load fine; treat a missing value as `[]`
   * everywhere it is read (`section.threads ?? []`). Section-level only, and never a
   * scored or colour-coded tag — just a label (ADR 0004).
   */
  threads?: string[]
  /**
   * Marked for a reel — "this moment could stand on its own" (surface brief 002). It
   * is DOCUMENT DATA, not a view setting, so it survives save, export/import and
   * version restore; it is what the Clips list and the Reels lens read.
   *
   * Optional so documents saved before this field load fine, and only ever written as
   * `true`: un-marking DELETES the key rather than storing `false`, so an unmarked
   * section carries no residue. Read it as `section.reel === true` everywhere. Like a
   * thread it is a plain mark, never a score or a colour (ADR 0004).
   */
  reel?: boolean
  /**
   * The scene card's two optional notes (craft drawer, `craft.ts`): who wants what,
   * and what stands in the way. Plain writer's notes — never scored, never required,
   * and never shown until the writer opens that template (Charter: craft is pull-only).
   *
   * Optional so documents saved before these fields load fine, and written with the
   * same residue-free posture as `reel`: blanking a field DELETES the key rather than
   * storing an empty string. Read them through `sceneCard(section)`.
   */
  intention?: string
  obstacle?: string
}

/**
 * One piece of research/reference kept alongside the draft — a source, a quote, an
 * excerpt, a link. Materials are a first-class LINKED sibling of the manuscript
 * (roadmap Phase 1), NOT a generic notes bin: each carries a stable `id` so the
 * current lineage record can link it to a section. Exact source spans and written
 * ranges are a later Phase 3 extension.
 * They are deliberately NOT the manuscript — excluded from the word count, the
 * runtime readout, export, and the back-catalogue search.
 */
export interface MaterialItem {
  id: string
  title: string
  /** Where it came from — a citation or a URL. */
  source: string
  /** The material's text: a quote, an excerpt, or a note. */
  body: string
}

/**
 * A PROMISE the piece makes and later keeps — "the gun on the mantel" in plain
 * writer language (ADR 0015). The writer marks a section as the SETUP; later they
 * mark another section as its PAYOFF. Until they do, the promise is OPEN, and an
 * open promise is a jumpable row in Findings.
 *
 * It is a plain marker system — the same shape as the reel marks and Takes. Nothing
 * here is scored, inferred or judged: the app only counts what the writer marked
 * (ADR 0004). No trademarked craft-framework name appears in the model or the UI.
 *
 * NAMED `StoryPromise`, not `Promise`, on purpose: `@katib/core` re-exports every
 * name from this file, so an interface called `Promise` would shadow the JavaScript
 * built-in in every file that imports from the package.
 */
export interface StoryPromise {
  id: string
  /** The section where the setup was marked. */
  setupSectionId: string
  /**
   * A short, plain copy of the setup's own words, taken when the mark was made — so
   * the list can still SAY what was promised after the section has been rewritten,
   * and can still name it if the section is later removed. Never re-derived, so it
   * reads as the writer's own line at the moment they marked it.
   */
  setupText: string
  /** The section marked as the payoff. Absent while the promise is still OPEN. */
  payoffSectionId?: string
  createdAt: string // ISO
}

export interface StudioDocument {
  id: string
  title: string
  /** References a Format.id (resolved via @katib/packs). */
  formatId: string
  status: DocStatus
  sections: Section[]
  /**
   * The setup/payoff marks the writer has made (see `StoryPromise`). Optional so
   * documents saved before this field load fine; treat a missing value as `[]`
   * everywhere it is read (`doc.promises ?? []`). Document DATA, not a view setting,
   * so it travels with save, export/import and version restore.
   */
  promises?: StoryPromise[]
  /**
   * @deprecated Superseded by `materials` (a first-class linked sibling, not a
   * generic bin). Kept for lossless loading of older documents; `migrateLegacyNotes`
   * folds any non-empty value into a single Material on open. Do not write to it.
   */
  notes?: string
  /**
   * Research/reference kept alongside the draft. The current lineage record links each
   * Material to Sections, not to exact source spans or written ranges. NOT the manuscript:
   * excluded from the word count, the runtime
   * readout, export, and the back-catalogue search — those read only section
   * title/body. Optional so documents saved before this field load fine; treat a
   * missing value as `[]` everywhere it is read (`doc.materials ?? []`).
   */
  materials?: MaterialItem[]
  /**
   * Which material feeds which section — the Material↔Section links (see `lineage.ts`).
   * They live ON the document because both of their ends do, so a link travels with
   * the writing through save, version restore, `.ktb` export/import and duplication.
   *
   * Optional so documents saved before this field load fine; treat a missing value as
   * `[]` everywhere it is read (`doc.links ?? []`). Only ever written once a link
   * exists — a document nobody has linked anything in carries no residue (the same
   * posture as `Section.reel` and `projectId`).
   */
  links?: Lineage[]
  /**
   * Which project this document is filed under (ADR 0012 — projects group the
   * library one level above documents, never nested). Optional on purpose: a
   * document saved before projects existed simply has no value, and every reader
   * treats that as "the default project" (`projectIdOf` in project.ts). That is the
   * whole migration — nothing is ever rewritten, so it is lossless and reversible.
   *
   * Only ever written for a NON-default project: filing a document back under the
   * default DELETES the key rather than storing the default id, so an unfiled
   * document carries no residue (the same posture as `Section.reel`).
   */
  projectId?: string
  /** The source of a duplicated working document. A duplicate starts a new History line. */
  ancestry?: {
    kind: 'duplicate'
    sourceDocumentId: string
    sourceTitle: string
    duplicatedAt: string
  }
  /**
   * The limited fact recorded for writing brought in from an older local archive.
   * It deliberately says nothing about authorship, dates, sources, or provenance:
   * the original file name is all the studio knows.
   */
  importRecord?: {
    kind: 'back-catalogue'
    sourceTrail: 'unknown'
    originalFilename: string
    sourceFormat: 'txt' | 'markdown'
    importedAt: string
  }
  /**
   * The beats ticked off on the craft drawer's 15-beat sheet (`craft.ts`), in sheet
   * order. A checklist the writer keeps, nothing more: no score is derived from it and
   * nothing is ever rewritten because of it (ADR 0004).
   *
   * Optional, and written the same residue-free way as `Section.reel`: unticking the
   * last beat DELETES the key rather than storing an empty array. Read a missing value
   * as `[]` (`doc.beatSheet ?? []`).
   */
  beatSheet?: string[]
  createdAt: string // ISO
  updatedAt: string // ISO
}

/** Collision-resistant id. `crypto.randomUUID` exists in browsers and Node ≥ 16. */
function newId(): string {
  return crypto.randomUUID()
}

export interface CreateDocumentOptions {
  /** ISO timestamp; defaults to now. Passed in so the function stays deterministic for tests. */
  now?: string
  title?: string
  id?: string
}

/**
 * Mint a blank document from a Format — one empty Section per structure-template
 * slot (ADR 0007: any format is a first-class starting point, no "source" piece
 * required). Every id is stable from birth (ADR 0011).
 */
export function createDocument(format: Format, opts: CreateDocumentOptions = {}): StudioDocument {
  const now = opts.now ?? new Date().toISOString()
  const sections: Section[] = format.structureTemplate.map((slot) => ({
    id: newId(),
    role: slot.role,
    title: slot.label,
    body: '',
  }))
  return {
    id: opts.id ?? newId(),
    title: opts.title ?? `Untitled ${format.label}`,
    formatId: format.id,
    status: 'draft',
    sections,
    notes: '',
    materials: [],
    createdAt: now,
    updatedAt: now,
  }
}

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
  linkId?: () => string
  /** Mints fresh ids for copied Materials and Promises. */
  ownedId?: () => string
}

/**
 * Make a copy of a document — the familiar Finder / Word / Google Drive "Duplicate".
 * Returns a NEW document with brand-new ids (top-level AND every section, since ids
 * are stable from birth and must be unique — ADR 0011), its title suffixed "(copy)",
 * and everything else (formatId, status, notes, materials, promises, section
 * title/body/role) carried over — nothing is lost.
 *
 * Every promise's setup/payoff pointer AND every Material↔Section link is re-pointed through
 * the SAME old-id → new-id map the sections were copied with, so a copy's promises and
 * links point at the copy's own sections instead of at the original's (which would leave
 * every one of them reading as "the section is gone").
 *
 * PURE: deep-copies `sections`, `materials` and `promises` (new arrays + new objects)
 * and never mutates the input, so the source document is untouched.
 */
export function duplicateDocument(doc: StudioDocument, opts: DuplicateDocumentOptions): StudioDocument {
  const mintOwnedId = opts.ownedId ?? newId
  const idMap = new Map<string, string>()
  const sections: Section[] = doc.sections.map((s) => {
    const id = opts.sectionId()
    idMap.set(s.id, id)
    return { ...s, id }
  })
  const materialIdMap = new Map<string, string>()
  const materials: MaterialItem[] = (doc.materials ?? []).map((m) => {
    const id = mintOwnedId()
    materialIdMap.set(m.id, id)
    return { ...m, id }
  })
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
  // The Material↔Section links move the same way the promises above do: each one keeps the
  // material it points at (materials are copied with their own ids) and is re-pointed at
  // the COPY's section through the same map. Fresh link ids, because a copy shares no id
  // with its source; each old link is visited once, so a plain generator is enough.
  const mintLinkId = opts.linkId ?? newId
  const links = remapLineage(
    doc.links ?? [],
    (id) => idMap.get(id) ?? id,
    () => mintLinkId(),
  ).map((link) => ({ ...link, materialId: materialIdMap.get(link.materialId) ?? link.materialId }))
  const title = doc.title ? `${doc.title} (copy)` : 'Untitled (copy)'
  const copy: StudioDocument = {
    id: opts.id,
    title,
    formatId: doc.formatId,
    status: doc.status,
    sections,
    notes: doc.notes,
    materials,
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
  if (doc.importRecord !== undefined) copy.importRecord = structuredClone(doc.importRecord)
  if (doc.beatSheet !== undefined) copy.beatSheet = [...doc.beatSheet]
  // Nothing linked, no key — a copy of an unlinked document is byte-identical to one
  // made before links existed (the same no-residue rule the field itself carries).
  if (links.length > 0) copy.links = links
  return copy
}

/**
 * Move section `fromId` to sit at `toId`'s position. Returns the SAME doc reference
 * (no-op) if either id is missing or they are equal — so a caller can skip a write.
 * Pure: does not touch `updatedAt` (the state layer stamps that on apply).
 */
export function reorderSections(doc: StudioDocument, fromId: string, toId: string): StudioDocument {
  if (fromId === toId) return doc
  const from = doc.sections.findIndex((s) => s.id === fromId)
  const to = doc.sections.findIndex((s) => s.id === toId)
  if (from === -1 || to === -1) return doc
  const sections = [...doc.sections]
  const [moved] = sections.splice(from, 1)
  if (!moved) return doc
  sections.splice(to, 0, moved)
  return { ...doc, sections }
}

/** Patch a section's title, body, and/or threads. Returns the same doc reference if nothing matched. */
export function updateSection(
  doc: StudioDocument,
  sectionId: string,
  patch: { title?: string; body?: string; threads?: string[] },
): StudioDocument {
  let changed = false
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    changed = true
    return { ...s, ...patch }
  })
  return changed ? { ...doc, sections } : doc
}

/**
 * Toggle a named thread on a section — add it when absent, remove it when present.
 * The pure logic behind the tagging UI's chip add/remove. Reads a missing `threads`
 * as `[]` and always returns a section whose `threads` is a defined array; never
 * mutates the input.
 */
export function toggleSectionThread(section: Section, thread: string): Section {
  const threads = section.threads ?? []
  const next = threads.includes(thread)
    ? threads.filter((t) => t !== thread)
    : [...threads, thread]
  return { ...section, threads: next }
}

/**
 * Flip the reel mark on one section — mark it when it isn't, un-mark it when it is
 * (surface brief 002). The pure logic behind the Inspector's one toggle, the Edit-menu
 * row and anything else that later marks a moment.
 *
 * Un-marking REMOVES the field instead of storing `false`, so a section that has been
 * marked and un-marked is byte-identical to one that never was. Returns the SAME doc
 * reference (no-op) when the id matches nothing, and never mutates the input.
 */
export function toggleSectionReel(doc: StudioDocument, sectionId: string): StudioDocument {
  let changed = false
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    changed = true
    if (s.reel !== true) return { ...s, reel: true }
    const next = { ...s }
    delete next.reel
    return next
  })
  return changed ? { ...doc, sections } : doc
}

/**
 * The marked sections, in DOCUMENT ORDER — what the Clips list shows and what the
 * Reels lens reads through. Order is the piece's own order (custom ordering comes
 * later, with lanes). Returns `[]` when nothing is marked.
 */
export function reelSections(doc: StudioDocument): Section[] {
  return doc.sections.filter((s) => s.reel === true)
}

/* ---- Promises (setup → payoff marks) ------------------------------------ */
/* Plain markers, in the same posture as the reel mark and Takes: pure functions,
 * `doc.promises ?? []` everywhere (the field is optional so older documents load
 * fine), a NEW doc back, the SAME doc back on a no-op, and nothing mutated. Every
 * one of them is meant to be run through the app's single edit door, so a mark and
 * an un-mark are each one ⌘Z step. */

/** How much of the setup's own words the stored preview keeps. */
const PROMISE_TEXT_MAX = 90

/**
 * The short line a promise is recognised by: the section's TITLE if it has one,
 * otherwise the first non-blank line of its prose, whitespace collapsed and capped.
 * (The same "recognise it by its head" rule the Takes list uses.)
 */
export function promiseSetupText(section: Pick<Section, 'title' | 'body'>): string {
  const fromTitle = section.title.replace(/\s+/g, ' ').trim()
  const line =
    fromTitle ||
    (section.body
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((l) => l.replace(/\s+/g, ' ').trim())
      .find((l) => l.length > 0) ??
      '')
  return line.length > PROMISE_TEXT_MAX ? `${line.slice(0, PROMISE_TEXT_MAX)}…` : line
}

/** Injected id + clock for marking a setup (this file mints neither itself). */
export interface PromiseStamp {
  id: string
  /** ISO timestamp. */
  now: string
}

/**
 * MARK AS SETUP — record that this section promises something. Returns the SAME doc
 * (a no-op) when the id matches no section. A section MAY hold more than one setup:
 * one paragraph can plant two different things, and the app must not decide that for
 * the writer.
 */
export function addPromiseSetup(
  doc: StudioDocument,
  sectionId: string,
  stamp: PromiseStamp,
): StudioDocument {
  const section = doc.sections.find((s) => s.id === sectionId)
  if (!section) return doc
  const promise: StoryPromise = {
    id: stamp.id,
    setupSectionId: sectionId,
    setupText: promiseSetupText(section),
    createdAt: stamp.now,
  }
  return { ...doc, promises: [...(doc.promises ?? []), promise] }
}

/**
 * MARK AS PAYOFF — say which section keeps a given promise. Returns the SAME doc when
 * the promise or the section is unknown, or when that promise already points at this
 * very section. Re-pointing an already-paid promise at a different section is allowed
 * (the writer moved the payoff); it is one edit, and ⌘Z takes it back.
 */
export function markPromisePayoff(
  doc: StudioDocument,
  promiseId: string,
  sectionId: string,
): StudioDocument {
  const promises = doc.promises ?? []
  if (!doc.sections.some((s) => s.id === sectionId)) return doc
  let changed = false
  const next = promises.map((p) => {
    if (p.id !== promiseId || p.payoffSectionId === sectionId) return p
    changed = true
    return { ...p, payoffSectionId: sectionId }
  })
  return changed ? { ...doc, promises: next } : doc
}

/**
 * REOPEN — take the payoff mark off again, so the promise goes back to OPEN. Removes
 * the key rather than storing an empty value, so a promise that was paid off and
 * reopened is byte-identical to one that never was (the `Section.reel` posture).
 */
export function reopenPromise(doc: StudioDocument, promiseId: string): StudioDocument {
  const promises = doc.promises ?? []
  let changed = false
  const next = promises.map((p) => {
    if (p.id !== promiseId || p.payoffSectionId === undefined) return p
    changed = true
    const copy = { ...p }
    delete copy.payoffSectionId
    return copy
  })
  return changed ? { ...doc, promises: next } : doc
}

/** Take a promise mark off the piece entirely. Same doc back when the id is unknown. */
export function removePromise(doc: StudioDocument, promiseId: string): StudioDocument {
  const promises = doc.promises ?? []
  if (!promises.some((p) => p.id === promiseId)) return doc
  return { ...doc, promises: promises.filter((p) => p.id !== promiseId) }
}

/** Every promise still waiting for its payoff, oldest first — the Findings rows. */
export function openPromises(doc: StudioDocument): StoryPromise[] {
  return (doc.promises ?? []).filter((p) => p.payoffSectionId === undefined)
}

/** Every promise that has been paid off, oldest first. */
export function paidOffPromises(doc: StudioDocument): StoryPromise[] {
  return (doc.promises ?? []).filter((p) => p.payoffSectionId !== undefined)
}

/**
 * The promises whose setup section is marked on `sectionId` — what the Inspector
 * shows for the section the writer is in.
 */
export function promisesSetUpIn(doc: StudioDocument, sectionId: string): StoryPromise[] {
  return (doc.promises ?? []).filter((p) => p.setupSectionId === sectionId)
}

/* ---- Two Clocks (ADR 0015) ---------------------------------------------- */
/* Nothing new is computed here. Both numbers already existed and were already shown,
 * just apart: the reading pace is the core's own default tempo, and the speaking pace
 * is the tempo the spoken formats already carry. Two Clocks puts them side by side so
 * "reads short, plays long" is visible by simple comparison. */

/** The pace a page is READ at — the core's own default (and the newsletter's tempo). */
export const READING_WPM = DEFAULT_WPM

/**
 * The pace a page is SPOKEN at — the value the video formats already set as their
 * `tempoWpm`. It lives here (not in the packs) only as the FALLBACK for a format that
 * doesn't name a spoken tempo of its own; a format that does always wins.
 */
export const SPEAKING_WPM = 150

/** The two paces one document is measured at. */
export interface ClockTempos {
  readingWpm: number
  speakingWpm: number
}

/**
 * Which of a Format's numbers is which clock, read straight off the Format DATA: a
 * format that measures itself in run-minutes or seconds is a SPOKEN format, so its own
 * `tempoWpm` is the speaking clock; any other format measures reading, so its tempo is
 * the reading clock. The clock the format does not name falls back to the core pace.
 */
export function clockTempos(format: Format | null | undefined): ClockTempos {
  const own = format?.tempoWpm
  if (!format || own === undefined) return { readingWpm: READING_WPM, speakingWpm: SPEAKING_WPM }
  const spoken = format.lengthUnit === 'run-min' || format.lengthUnit === 'sec'
  return spoken
    ? { readingWpm: READING_WPM, speakingWpm: own }
    : { readingWpm: own, speakingWpm: SPEAKING_WPM }
}

/** Both clocks for one document, with the pace each was counted at. */
export interface TwoClocks extends ClockTempos {
  readingMinutes: number
  speakingMinutes: number
}

/** The whole document on both clocks (the same runtime proxy, at two paces). */
export function documentTwoClocks(
  doc: StudioDocument,
  format: Format | null | undefined,
): TwoClocks {
  const { readingWpm, speakingWpm } = clockTempos(format)
  return {
    readingWpm,
    speakingWpm,
    readingMinutes: documentRuntimeMinutes(doc, readingWpm),
    speakingMinutes: documentRuntimeMinutes(doc, speakingWpm),
  }
}

/** "Reading ≈ 5 min · Speaking ≈ 8 min" — the side-by-side readout. */
export function formatTwoClocks(clocks: TwoClocks): string {
  return `Reading ≈ ${formatMinutes(clocks.readingMinutes)} · Speaking ≈ ${formatMinutes(
    clocks.speakingMinutes,
  )}`
}

/**
 * What the two numbers actually counted, in one plain sentence — the label that must
 * ride with any proxy (ADR 0004). Never a verdict, just the method.
 */
export function twoClocksMethod(clocks: TwoClocks): string {
  return `Counted from your words: reading at ${clocks.readingWpm} words a minute, speaking at ${clocks.speakingWpm}.`
}

/** A fresh empty section with a stable id — for "add a section". */
export function blankSection(title = ''): Section {
  return { id: newId(), title, body: '' }
}

/** Insert `section` at `index` (clamped into range). Returns a new doc. */
export function insertSectionAt(
  doc: StudioDocument,
  section: Section,
  index: number,
): StudioDocument {
  const i = Math.max(0, Math.min(index, doc.sections.length))
  const sections = [...doc.sections]
  sections.splice(i, 0, section)
  return { ...doc, sections }
}

/** Remove a section by id. Returns the SAME doc reference (no-op) if not found. */
export function removeSection(doc: StudioDocument, id: string): StudioDocument {
  if (!doc.sections.some((s) => s.id === id)) return doc
  return { ...doc, sections: doc.sections.filter((s) => s.id !== id) }
}

/* ---- Materials (a first-class linked sibling of the draft) --------------- */
/* These mirror the section helpers above: pure, they read `doc.materials ?? []`
 * (the field is optional so older docs load fine), return a NEW doc, and mutate
 * nothing. */

/** A fresh empty material with a stable id — for "add a material". */
export function blankMaterial(): MaterialItem {
  return { id: newId(), title: '', source: '', body: '' }
}

/** Append `item` to the document's materials. Returns a new doc. */
export function addMaterial(doc: StudioDocument, item: MaterialItem): StudioDocument {
  return { ...doc, materials: [...(doc.materials ?? []), item] }
}

/** Patch a material's title/source/body. Returns the same doc reference if nothing matched. */
export function updateMaterial(
  doc: StudioDocument,
  id: string,
  patch: { title?: string; source?: string; body?: string },
): StudioDocument {
  const materials = doc.materials ?? []
  let changed = false
  const next = materials.map((m) => {
    if (m.id !== id) return m
    changed = true
    return { ...m, ...patch }
  })
  return changed ? { ...doc, materials: next } : doc
}

/** Remove a material by id. Returns the SAME doc reference (no-op) if not found. */
export function removeMaterial(doc: StudioDocument, id: string): StudioDocument {
  const materials = doc.materials ?? []
  if (!materials.some((m) => m.id === id)) return doc
  return { ...doc, materials: materials.filter((m) => m.id !== id) }
}

/**
 * Fold a legacy freeform `notes` string into the Materials model — lossless (Charter:
 * nothing is lost) and idempotent. If `notes` is non-empty AND there are no materials
 * yet, move it into one material titled "Notes" and clear `notes`; otherwise return
 * the doc unchanged. Pure except for minting one id (like `blankMaterial`), so the
 * state layer can apply it on open without touching `updatedAt` or marking dirty.
 */
export function migrateLegacyNotes(doc: StudioDocument): StudioDocument {
  const notes = doc.notes ?? ''
  if (notes.length === 0) return doc
  if ((doc.materials ?? []).length !== 0) return doc
  return {
    ...doc,
    materials: [{ id: newId(), title: 'Notes', source: '', body: notes }],
    notes: '',
  }
}

/**
 * The lanes that exist — the sorted, de-duped union of every section's threads. Drives
 * the manuscript's Lanes control, where picking one "solos" that thread. Reads a
 * missing `threads` as `[]`, and returns `[]` when nothing is tagged yet.
 */
export function documentThreads(doc: StudioDocument): string[] {
  const seen = new Set<string>()
  for (const section of doc.sections) {
    for (const thread of section.threads ?? []) seen.add(thread)
  }
  return [...seen].sort((a, b) => a.localeCompare(b))
}

/** Total words across every section body (via the core length engine). */
export function documentWordCount(doc: StudioDocument): number {
  return doc.sections.reduce((sum, s) => sum + countWords(s.body), 0)
}

/** Total runtime minutes across every section body at a given tempo (honest proxy — ADR 0004). */
export function documentRuntimeMinutes(doc: StudioDocument, wpm: number): number {
  return doc.sections.reduce((sum, s) => sum + runtimeMinutesForText(s.body, wpm), 0)
}

/** Total words across the MARKED sections only — the Reels lens header's first fact. */
export function reelWordCount(doc: StudioDocument): number {
  return reelSections(doc).reduce((sum, s) => sum + countWords(s.body), 0)
}

/**
 * Total runtime minutes across the MARKED sections only, at a given tempo — the same
 * honest proxy the status bar uses, measured over just the marked material (ADR 0004).
 */
export function reelRuntimeMinutes(doc: StudioDocument, wpm: number): number {
  return reelSections(doc).reduce((sum, s) => sum + runtimeMinutesForText(s.body, wpm), 0)
}
