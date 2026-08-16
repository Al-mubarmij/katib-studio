/**
 * Katib core — DELIVERABLES: what the edit needs, derived from the script that is
 * already written (ADR 0025).
 *
 * NAMING, said once so it cannot drift. The project tree's node is "Deliverables" and
 * this is its record. It is NOT `deliverables.ts`, which is the recipient-neutral
 * Production Packet ENGINE (ADR 0021) — that file assembles files and manifests and
 * owns no document field. This file owns one optional document field and knows nothing
 * about packets.
 *
 * FOUR RULES, and between them they decide everything below.
 *
 *  1. **The studio makes WORDS, DATA and SPECS — never a visual design.** A lower
 *     third here is the two lines of text and nothing else; a quote card is the quote,
 *     who said it and where it came from. No image, no font, no layout, no colour. A
 *     preview frame is a drawing that says it is a drawing, and it never becomes a file.
 *  2. **Derived, not duplicated.** The shot list's rows ARE the script's sections. The
 *     caption draft IS the script's prose, re-chunked. The shorts list IS the sections
 *     already marked. Nothing here is a second copy the writer has to keep in step, so
 *     rewriting the script moves every one of them.
 *  3. **No invented facts (ADR 0004).** The clearest case is captions: real WebVTT and
 *     SRT need real timings, and the studio has no audio. So it produces an UNTIMED
 *     draft and says so in the header, rather than manufacturing timecodes from a
 *     words-per-minute proxy and letting them look like measurements.
 *  4. **Residue-free, like every field beside it.** A row the writer blanked deletes
 *     its key rather than storing empty strings, so a document nobody has opened
 *     Deliverables on carries no `deliverables` key at all.
 *
 * Every function is pure: it returns a NEW record, never mutates its input, and
 * returns the SAME reference on a no-op so a caller can skip a write — the convention
 * `document.ts`, `project.ts` and `packaging.ts` already use.
 */
import {
  type MaterialPassageLink,
  type RangeAnchor,
  type StudioDocument,
} from './document'
import { reanchorDurableTextRange, type DurableTextRange } from './textRange'

/* ---- the shot / B-roll list ------------------------------------------------
 *
 * ONE ROW PER SECTION. That is deliberately NOT the classic shot-list shape (one row
 * per camera setup, with shot size, angle, movement, lens and take) — it is the
 * two-column **AV script** and the documentary **paper edit**, which are the forms
 * that really are one row per script beat: what they hear on one side, what they see
 * on the other. Celtx, Boords and StudioBinder all publish that form for explainers
 * and documentaries, and it is the only one a writing studio can honestly fill in,
 * because the studio knows the script and knows nothing about the camera.
 *
 * The column names are the trade's, not ours, with one trap avoided: "Shot Type"
 * already means CAMERA ANGLE in StudioBinder's own template, so the column that says
 * where the picture comes from is called **Footage type** instead. `Visual` is
 * Boords' word for the what-you-see column; `Source` comes from archival/stock and
 * paper-edit practice; `Notes` is universal.
 */

export interface ShotRow {
  /** The picture over this section, in the writer's words. Boords calls it "Visual". */
  visual: string
  /**
   * Where the picture comes from, as a pack-declared id (`footage.stock`, …). Core
   * never interprets it: the vocabulary is DATA, so a different kind of production
   * declares a different list without touching this file. Empty means unset.
   */
  footageType: string
  /** The specific source — an archive, a stock library, a file, a person. */
  source: string
  /** Anything else the edit needs to know about this row. */
  notes: string
}

/** A shot row with nothing in it — what an untouched section's row reads as. */
export const EMPTY_SHOT_ROW: ShotRow = { visual: '', footageType: '', source: '', notes: '' }

/* ---- on-screen text and quote cards ----------------------------------------
 *
 * ONE anchored record family, two kinds. Both are "words that go on screen, belonging
 * to an exact line of the script", so they share one storage array, one anchor
 * lifecycle and one re-anchoring path — the same durable-range substrate comments and
 * exact Material links already use (ADR 0019, ADR 0020). Their FIELDS and their views
 * differ; their plumbing does not. Duplicating the anchor lifecycle per kind would
 * have been the same code three times and three times the ways to get detachment
 * wrong.
 *
 * The two slots are named `primary` / `secondary` because what they hold depends on
 * the kind, and the pack spec supplies the label the writer actually sees:
 *
 *   lower-third   primary = the NAME          secondary = the ROLE
 *   quote-card    primary = the SPEAKER       secondary = the SOURCE (an override)
 *
 * The QUOTE itself is never a field. It is `anchor.quote` — the exact words captured
 * from the script — so a quote card cannot drift from what the script actually says,
 * and rewriting the line either moves the card or visibly detaches it.
 */

export type ScreenNoteKind = 'lower-third' | 'quote-card'

export const SCREEN_NOTE_KINDS: readonly ScreenNoteKind[] = ['lower-third', 'quote-card']

export interface ScreenNote {
  id: string
  kind: ScreenNoteKind
  /** The exact line this belongs to. Carries the quote; detaches visibly (ADR 0019). */
  anchor: RangeAnchor
  /** Lower third: the name. Quote card: the speaker. */
  primary: string
  /**
   * Lower third: the role. Quote card: the source — and there an EMPTY value is not
   * "no source", it means "use the one the script already records" (see
   * `screenNoteSource`). Blanking it therefore returns the card to the attached
   * material rather than silently dropping the attribution.
   */
  secondary: string
  createdAt: string // ISO
}

/* ---- pronunciation ---------------------------------------------------------
 *
 * A respelling is for the person reading it aloud; IPA is the precise reference for
 * anyone who reads it. Both are the writer's own; nothing is generated, and no
 * pronunciation is ever guessed from spelling.
 */

export interface PronunciationTerm {
  id: string
  term: string
  /** A plain read-it-like-this respelling, e.g. "chur-NOH-bil". */
  respelling: string
  /** Optional IPA, for whoever wants the exact form. Absent rather than empty. */
  ipa?: string
}

/* ---- shorts ----------------------------------------------------------------
 *
 * The candidates are the sections the writer already marked (`section.reel === true`
 * — the code id stays `reel`, the writer's word is "Short"). This record adds only the
 * two things a marked moment needs before it can be cut: how the short opens, and the
 * line it is posted with. Keyed by section, so unmarking a section leaves its plan
 * harmlessly parked rather than destroying it.
 */

export interface ShortPlan {
  /** How the short opens — its first seconds. */
  hook: string
  /** The line it is posted with. */
  caption: string
}

export const EMPTY_SHORT_PLAN: ShortPlan = { hook: '', caption: '' }

/* ---- the record ----------------------------------------------------------- */

export interface Deliverables {
  /** Shot rows, keyed by the SECTION they describe. A blank row keeps no key. */
  shots?: Record<string, ShotRow>
  /** On-screen text and quote cards, in the order they were added. */
  screenNotes?: ScreenNote[]
  terms?: PronunciationTerm[]
  /** Hook and caption per marked short candidate, keyed by section. */
  shorts?: Record<string, ShortPlan>
}

const EMPTY: Deliverables = {}

function readText(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function readShotRow(value: unknown): ShotRow | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  const row: ShotRow = {
    visual: readText(raw.visual),
    footageType: readText(raw.footageType),
    source: readText(raw.source),
    notes: readText(raw.notes),
  }
  return isBlankShotRow(row) ? null : row
}

function readShortPlan(value: unknown): ShortPlan | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  const plan: ShortPlan = { hook: readText(raw.hook), caption: readText(raw.caption) }
  return isBlankShortPlan(plan) ? null : plan
}

function readKeyed<T>(value: unknown, read: (item: unknown) => T | null): Record<string, T> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
  const out: Record<string, T> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (!key.trim()) continue
    const parsed = read(item)
    if (parsed) out[key] = parsed
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function isAnchor(value: unknown): value is RangeAnchor {
  if (typeof value !== 'object' || value === null) return false
  const raw = value as Partial<RangeAnchor>
  return (
    typeof raw.id === 'string' && raw.id.length > 0 &&
    typeof raw.sectionId === 'string' && raw.sectionId.length > 0 &&
    typeof raw.start === 'number' && typeof raw.end === 'number' &&
    typeof raw.quote === 'string' &&
    (raw.state === 'attached' || raw.state === 'detached')
  )
}

function readScreenNotes(value: unknown): ScreenNote[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const notes: ScreenNote[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    const kind = raw.kind
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    if (kind !== 'lower-third' && kind !== 'quote-card') continue
    if (!isAnchor(raw.anchor)) continue
    seen.add(raw.id)
    notes.push({
      id: raw.id,
      kind,
      anchor: structuredClone(raw.anchor),
      primary: readText(raw.primary),
      secondary: readText(raw.secondary),
      createdAt: readText(raw.createdAt),
    })
  }
  return notes.length > 0 ? notes : undefined
}

function readTerms(value: unknown): PronunciationTerm[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const terms: PronunciationTerm[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    seen.add(raw.id)
    const term: PronunciationTerm = {
      id: raw.id,
      term: readText(raw.term),
      respelling: readText(raw.respelling),
    }
    const ipa = readText(raw.ipa).trim()
    if (ipa) term.ipa = ipa
    // A BLANK term is kept, unlike a blank shot row. The difference is who created it:
    // every section has a shot row whether anyone wanted one or not, so an empty one is
    // residue — while a pronunciation row exists only because the writer pressed "Add",
    // and dropping it here would delete the row out from under the cursor before the
    // first keystroke landed in it. (The same trap the fixed packaging option ids
    // avoid, ADR 0024.)
    terms.push(term)
  }
  return terms.length > 0 ? terms : undefined
}

/**
 * The document's deliverables, or an empty record when it has none.
 *
 * TOLERANT on purpose, exactly like `packagingOf`: a document written before this
 * existed has no field, and a damaged field reads as far as it can rather than
 * throwing. Deliverables must never be the reason a document will not open.
 */
export function deliverablesOf(doc: { deliverables?: unknown }): Deliverables {
  const raw = doc.deliverables
  if (typeof raw !== 'object' || raw === null) return EMPTY
  const value = raw as Record<string, unknown>
  const next: Deliverables = {}
  const shots = readKeyed(value.shots, readShotRow)
  if (shots) next.shots = shots
  const screenNotes = readScreenNotes(value.screenNotes)
  if (screenNotes) next.screenNotes = screenNotes
  const terms = readTerms(value.terms)
  if (terms) next.terms = terms
  const shorts = readKeyed(value.shorts, readShortPlan)
  if (shorts) next.shorts = shorts
  return next
}

export function isBlankShotRow(row: ShotRow): boolean {
  return (
    row.visual.trim() === '' && row.footageType.trim() === '' &&
    row.source.trim() === '' && row.notes.trim() === ''
  )
}

export function isBlankShortPlan(plan: ShortPlan): boolean {
  return plan.hook.trim() === '' && plan.caption.trim() === ''
}

export function isBlankTerm(term: PronunciationTerm): boolean {
  return term.term.trim() === '' && term.respelling.trim() === '' && !term.ipa?.trim()
}

/** True when nothing has been written into the deliverables record yet. */
export function isDeliverablesEmpty(deliverables: Deliverables): boolean {
  return (
    deliverables.shots === undefined &&
    deliverables.screenNotes === undefined &&
    deliverables.terms === undefined &&
    deliverables.shorts === undefined
  )
}

/* ---- writing the record ---------------------------------------------------- */

/**
 * Drop a key whose map has gone empty, so a record the writer has emptied leaves no
 * `shots: {}` behind. The `delete` is on a fresh copy, never on the input.
 */
function withKeyed<K extends 'shots' | 'shorts'>(
  deliverables: Deliverables,
  key: K,
  map: Record<string, Deliverables[K] extends Record<string, infer V> | undefined ? V : never>,
): Deliverables {
  const next: Deliverables = { ...deliverables }
  if (Object.keys(map).length > 0) next[key] = map as Deliverables[K]
  else delete next[key]
  return next
}

/** This section's shot row, or an empty one. Never returns undefined — a section always has a row. */
export function shotRowFor(deliverables: Deliverables, sectionId: string): ShotRow {
  return deliverables.shots?.[sectionId] ?? EMPTY_SHOT_ROW
}

/** Patch one field of one section's shot row. Blanking the whole row removes its key. */
export function setShotRowField(
  deliverables: Deliverables,
  sectionId: string,
  field: keyof ShotRow,
  value: string,
): Deliverables {
  const current = shotRowFor(deliverables, sectionId)
  if (current[field] === value) return deliverables
  const row: ShotRow = { ...current, [field]: value }
  const map = { ...(deliverables.shots ?? {}) }
  if (isBlankShotRow(row)) delete map[sectionId]
  else map[sectionId] = row
  return withKeyed(deliverables, 'shots', map)
}

/** This section's short plan, or an empty one. */
export function shortPlanFor(deliverables: Deliverables, sectionId: string): ShortPlan {
  return deliverables.shorts?.[sectionId] ?? EMPTY_SHORT_PLAN
}

export function setShortPlanField(
  deliverables: Deliverables,
  sectionId: string,
  field: keyof ShortPlan,
  value: string,
): Deliverables {
  const current = shortPlanFor(deliverables, sectionId)
  if (current[field] === value) return deliverables
  const plan: ShortPlan = { ...current, [field]: value }
  const map = { ...(deliverables.shorts ?? {}) }
  if (isBlankShortPlan(plan)) delete map[sectionId]
  else map[sectionId] = plan
  return withKeyed(deliverables, 'shorts', map)
}

/* ---- pronunciation list ---------------------------------------------------- */

export function addPronunciationTerm(deliverables: Deliverables, id: string): Deliverables {
  if (!id.trim() || (deliverables.terms ?? []).some((term) => term.id === id)) return deliverables
  return { ...deliverables, terms: [...(deliverables.terms ?? []), { id, term: '', respelling: '' }] }
}

export function setPronunciationField(
  deliverables: Deliverables,
  id: string,
  field: 'term' | 'respelling' | 'ipa',
  value: string,
): Deliverables {
  const terms = deliverables.terms ?? []
  const index = terms.findIndex((term) => term.id === id)
  if (index === -1) return deliverables
  const current = terms[index]
  if (!current) return deliverables
  const next: PronunciationTerm = { ...current }
  if (field === 'ipa') {
    if ((current.ipa ?? '') === value) return deliverables
    // Residue-free: an emptied IPA loses its key rather than storing "".
    if (value.trim()) next.ipa = value
    else delete next.ipa
  } else {
    if (current[field] === value) return deliverables
    next[field] = value
  }
  const list = [...terms]
  list[index] = next
  return { ...deliverables, terms: list }
}

/**
 * Remove one term. Unlike a packaging candidate — which is a rejected idea worth
 * keeping — a pronunciation row is a plain list entry with nothing to preserve, so
 * removing it is ordinary and undoable through the provider's own ledger.
 */
export function removePronunciationTerm(deliverables: Deliverables, id: string): Deliverables {
  const terms = deliverables.terms ?? []
  if (!terms.some((term) => term.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = terms.filter((term) => term.id !== id)
  if (remaining.length > 0) next.terms = remaining
  else delete next.terms
  return next
}

/* ---- screen notes: add, edit, remove, re-anchor ----------------------------- */

export interface ScreenNoteStamp {
  noteId: string
  anchorId: string
  now: string
}

/**
 * A screen note over an already-captured durable range. The CAPTURE happens in
 * `document.ts` (`createScreenNote`), through the same one implementation comments and
 * exact links use — which is what keeps all three detaching by identical rules rather
 * than by three similar-looking copies.
 */
export function makeScreenNote(
  sectionId: string,
  kind: ScreenNoteKind,
  stamp: ScreenNoteStamp,
  captured: DurableTextRange,
): ScreenNote {
  return {
    id: stamp.noteId,
    kind,
    anchor: { ...captured, sectionId },
    primary: '',
    secondary: '',
    createdAt: stamp.now,
  }
}

/** Append a note, refusing a duplicate note or anchor id. Same reference on refusal. */
export function addScreenNote(deliverables: Deliverables, note: ScreenNote): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const ids = new Set(notes.flatMap((item) => [item.id, item.anchor.id]))
  if (ids.has(note.id) || ids.has(note.anchor.id)) return deliverables
  return { ...deliverables, screenNotes: [...notes, note] }
}

export function setScreenNoteField(
  deliverables: Deliverables,
  id: string,
  field: 'primary' | 'secondary',
  value: string,
): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const index = notes.findIndex((note) => note.id === id)
  const current = notes[index]
  if (!current || current[field] === value) return deliverables
  const list = [...notes]
  list[index] = { ...current, [field]: value }
  return { ...deliverables, screenNotes: list }
}

export function removeScreenNote(deliverables: Deliverables, id: string): Deliverables {
  const notes = deliverables.screenNotes ?? []
  if (!notes.some((note) => note.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = notes.filter((note) => note.id !== id)
  if (remaining.length > 0) next.screenNotes = remaining
  else delete next.screenNotes
  return next
}

export const screenNotesOfKind = (
  deliverables: Deliverables,
  kind: ScreenNoteKind,
): ScreenNote[] => (deliverables.screenNotes ?? []).filter((note) => note.kind === kind)

export const screenNotesForSection = (
  deliverables: Deliverables,
  sectionId: string,
): ScreenNote[] => (deliverables.screenNotes ?? []).filter((note) => note.anchor.sectionId === sectionId)

/**
 * Re-anchor every screen note in one section against the section's new body — the
 * same move `reanchorCommentsForSection` makes, through the same substrate, so a
 * screen note detaches under exactly the conditions a comment does.
 */
export function reanchorScreenNotes(deliverables: Deliverables, sectionId: string, nextBody: string): Deliverables {
  const notes = deliverables.screenNotes
  if (!notes) return deliverables
  let changed = false
  const list = notes.map((note) => {
    if (note.anchor.sectionId !== sectionId) return note
    const anchor: RangeAnchor = { ...reanchorDurableTextRange(note.anchor, nextBody), sectionId }
    if (JSON.stringify(anchor) === JSON.stringify(note.anchor)) return note
    changed = true
    return { ...note, anchor }
  })
  return changed ? { ...deliverables, screenNotes: list } : deliverables
}

/** Drop every screen note belonging to a section — the move a Cut makes. */
export function removeScreenNotesForSection(deliverables: Deliverables, sectionId: string): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const remaining = notes.filter((note) => note.anchor.sectionId !== sectionId)
  if (remaining.length === notes.length) return deliverables
  const next: Deliverables = { ...deliverables }
  if (remaining.length > 0) next.screenNotes = remaining
  else delete next.screenNotes
  return next
}

/**
 * Everything the record holds FOR one section, as a record of its own — the slice a
 * Cut keeps so that restoring the section brings its shot row, its short plan and its
 * on-screen text back with it. Empty when the section has nothing.
 */
export function sliceDeliverablesForSection(
  deliverables: Deliverables,
  sectionId: string,
): Deliverables {
  const slice: Deliverables = {}
  const notes = screenNotesForSection(deliverables, sectionId)
  if (notes.length > 0) slice.screenNotes = structuredClone(notes)
  const shot = deliverables.shots?.[sectionId]
  if (shot) slice.shots = { [sectionId]: { ...shot } }
  const short = deliverables.shorts?.[sectionId]
  if (short) slice.shorts = { [sectionId]: { ...short } }
  return slice
}

/**
 * Put a Cut's slice back, refusing rather than half-applying when any identity in it
 * already exists — the same all-or-nothing rule `restoreRangeComments` follows, so a
 * conflicting restore leaves the document exactly as it was and the caller can say so.
 */
export function restoreDeliverablesForSection(
  deliverables: Deliverables,
  sectionId: string,
  slice: Deliverables,
): Deliverables {
  if (isDeliverablesEmpty(slice)) return deliverables
  const notes = slice.screenNotes ?? []
  const owned = new Set((deliverables.screenNotes ?? []).flatMap((note) => [note.id, note.anchor.id]))
  if (notes.some((note) => note.anchor.sectionId !== sectionId || owned.has(note.id) || owned.has(note.anchor.id))) {
    return deliverables
  }
  let next: Deliverables = { ...deliverables }
  if (notes.length > 0) next.screenNotes = [...(deliverables.screenNotes ?? []), ...structuredClone(notes)]
  const shot = slice.shots?.[sectionId]
  // A row the writer has since typed into wins: restoring must never overwrite live work.
  if (shot && !next.shots?.[sectionId]) next = withKeyed(next, 'shots', { ...(next.shots ?? {}), [sectionId]: shot })
  const short = slice.shorts?.[sectionId]
  if (short && !next.shorts?.[sectionId]) {
    next = withKeyed(next, 'shorts', { ...(next.shorts ?? {}), [sectionId]: short })
  }
  return next
}

/** Drop the per-section rows belonging to a section — the other half of a Cut. */
export function removeSectionKeyedDeliverables(deliverables: Deliverables, sectionId: string): Deliverables {
  let next = deliverables
  if (next.shots?.[sectionId]) {
    const map = { ...next.shots }
    delete map[sectionId]
    next = withKeyed(next, 'shots', map)
  }
  if (next.shorts?.[sectionId]) {
    const map = { ...next.shorts }
    delete map[sectionId]
    next = withKeyed(next, 'shorts', map)
  }
  return next
}

/* ---- the quote card's source, DERIVED from the link that already exists ------
 *
 * A quote card's attribution is not a field the writer types twice. When the quoted
 * line already carries an exact Material-passage link (ADR 0020), the source is that
 * material's own recorded source, and the card simply reads it. The writer's own
 * `secondary` is an OVERRIDE on top of that — the same posture as a chapter label.
 *
 * This is attribution, never fact checking: it repeats what the writer recorded about
 * where a passage came from and makes no claim that anything was verified.
 */

export interface ScreenNoteSource {
  /** The line to print. Empty when there is nothing recorded and nothing typed. */
  text: string
  /** Where that line came from, so the UI can say so rather than implying authorship. */
  origin: 'written' | 'linked' | 'none'
}

/** Do these two ranges overlap at all? A card's quote need only touch its link. */
function overlaps(a: { start: number; end: number }, b: { start: number; end: number }): boolean {
  return a.start < b.end && b.start < a.end
}

export function screenNoteSource(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
  materialSource: (materialId: string) => string,
): ScreenNoteSource {
  const written = note.secondary.trim()
  if (written) return { text: written, origin: 'written' }
  const link = passageLinks.find(
    (candidate) =>
      candidate.manuscript.sectionId === note.anchor.sectionId &&
      candidate.manuscript.state === 'attached' &&
      note.anchor.state === 'attached' &&
      overlaps(candidate.manuscript, note.anchor),
  )
  const linked = link ? materialSource(link.material.materialId).trim() : ''
  return linked ? { text: linked, origin: 'linked' } : { text: '', origin: 'none' }
}

/* ---- the shot list, as rows ------------------------------------------------ */

export interface ShotListRow {
  sectionId: string
  /** 1-based position — every published template carries a row identifier. */
  ordinal: number
  /** The section's own title, which is what the writer will recognise it by. */
  sectionTitle: string
  row: ShotRow
}

/**
 * The shot list this script currently makes: every section, in order, including an
 * empty one — an empty section is a real part of the outline, and hiding it would
 * make the list quietly disagree with the tree.
 */
export function shotListRows(doc: StudioDocument, deliverables: Deliverables): ShotListRow[] {
  return doc.sections.map((section, index) => ({
    sectionId: section.id,
    ordinal: index + 1,
    sectionTitle: section.title || 'Untitled section',
    row: shotRowFor(deliverables, section.id),
  }))
}

/* ---- the shorts list, as rows ---------------------------------------------- */

export interface ShortRow {
  sectionId: string
  ordinal: number
  sectionTitle: string
  /** The section's own words, so the list says what the moment actually is. */
  text: string
  plan: ShortPlan
}

/**
 * The marked short candidates, in script order. `section.reel === true` is the mark
 * the writer already makes in the manuscript; nothing here infers a candidate.
 */
export function shortRows(doc: StudioDocument, deliverables: Deliverables): ShortRow[] {
  const rows: ShortRow[] = []
  doc.sections.forEach((section, index) => {
    if (section.reel !== true) return
    rows.push({
      sectionId: section.id,
      ordinal: index + 1,
      sectionTitle: section.title || 'Untitled section',
      text: section.body.trim(),
      plan: shortPlanFor(deliverables, section.id),
    })
  })
  return rows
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
  const shots = remapKeyed(deliverables.shots)
  if (shots) next.shots = shots
  const shorts = remapKeyed(deliverables.shorts)
  if (shorts) next.shorts = shorts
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
  if (deliverables.terms) {
    next.terms = deliverables.terms.map((term) => ({ ...term, id: mapOwnedId(term.id) }))
  }
  return next
}
