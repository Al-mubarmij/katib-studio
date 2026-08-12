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
}

export interface StudioDocument {
  id: string
  title: string
  /** References a Format.id (resolved via @katib/packs). */
  formatId: string
  status: DocStatus
  sections: Section[]
  /**
   * Freeform research/notes attached to the draft (the Scrivener "Document Notes"
   * side-pane). NOT the manuscript: it is deliberately excluded from the word count,
   * the runtime readout, export, and the back-catalogue search — those read only
   * section title/body. Optional so documents saved before this field load fine;
   * treat a missing value as `''` everywhere it is read.
   */
  notes?: string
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
 * and everything else (formatId, status, notes, section title/body/role) carried over.
 *
 * PURE: deep-copies `sections` (new array + new section objects) and never mutates the
 * input, so the source document is untouched.
 */
export function duplicateDocument(doc: StudioDocument, opts: DuplicateDocumentOptions): StudioDocument {
  const sections: Section[] = doc.sections.map((s) => ({ ...s, id: opts.sectionId() }))
  const title = doc.title ? `${doc.title} (copy)` : 'Untitled (copy)'
  return {
    id: opts.id,
    title,
    formatId: doc.formatId,
    status: doc.status,
    sections,
    notes: doc.notes,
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

/** Patch a section's title and/or body. Returns the same doc reference if nothing matched. */
export function updateSection(
  doc: StudioDocument,
  sectionId: string,
  patch: { title?: string; body?: string },
): StudioDocument {
  let changed = false
  const sections = doc.sections.map((s) => {
    if (s.id !== sectionId) return s
    changed = true
    return { ...s, ...patch }
  })
  return changed ? { ...doc, sections } : doc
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

/** Total words across every section body (via the core length engine). */
export function documentWordCount(doc: StudioDocument): number {
  return doc.sections.reduce((sum, s) => sum + countWords(s.body), 0)
}

/** Total runtime minutes across every section body at a given tempo (honest proxy — ADR 0004). */
export function documentRuntimeMinutes(doc: StudioDocument, wpm: number): number {
  return doc.sections.reduce((sum, s) => sum + runtimeMinutesForText(s.body, wpm), 0)
}
