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
import { countWords, runtimeMinutesForText } from './runtime'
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
}

/**
 * One piece of research/reference kept alongside the draft — a source, a quote, an
 * excerpt, a link. Materials are a first-class LINKED sibling of the manuscript
 * (roadmap Phase 1), NOT a generic notes bin: each carries a stable `id` so a later
 * phase can link a manuscript line to the exact material it came from (Phase 3).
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

export interface StudioDocument {
  id: string
  title: string
  /** References a Format.id (resolved via @katib/packs). */
  formatId: string
  status: DocStatus
  sections: Section[]
  /**
   * @deprecated Superseded by `materials` (a first-class linked sibling, not a
   * generic bin). Kept for lossless loading of older documents; `migrateLegacyNotes`
   * folds any non-empty value into a single Material on open. Do not write to it.
   */
  notes?: string
  /**
   * Research/reference kept alongside the draft (the thing the lineage connector
   * later links to). NOT the manuscript: excluded from the word count, the runtime
   * readout, export, and the back-catalogue search — those read only section
   * title/body. Optional so documents saved before this field load fine; treat a
   * missing value as `[]` everywhere it is read (`doc.materials ?? []`).
   */
  materials?: MaterialItem[]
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
}

/**
 * Make a copy of a document — the familiar Finder / Word / Google Drive "Duplicate".
 * Returns a NEW document with brand-new ids (top-level AND every section, since ids
 * are stable from birth and must be unique — ADR 0011), its title suffixed "(copy)",
 * and everything else (formatId, status, notes, materials, section title/body/role)
 * carried over — nothing is lost.
 *
 * PURE: deep-copies `sections` and `materials` (new arrays + new objects) and never
 * mutates the input, so the source document is untouched.
 */
export function duplicateDocument(doc: StudioDocument, opts: DuplicateDocumentOptions): StudioDocument {
  const sections: Section[] = doc.sections.map((s) => ({ ...s, id: opts.sectionId() }))
  const materials: MaterialItem[] = (doc.materials ?? []).map((m) => ({ ...m }))
  const title = doc.title ? `${doc.title} (copy)` : 'Untitled (copy)'
  return {
    id: opts.id,
    title,
    formatId: doc.formatId,
    status: doc.status,
    sections,
    notes: doc.notes,
    materials,
    createdAt: opts.now,
    updatedAt: opts.now,
  }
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
