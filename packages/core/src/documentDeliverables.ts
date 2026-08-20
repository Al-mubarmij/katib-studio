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
  type MaterialItem,
  type MaterialPassageLink,
  type RangeAnchor,
  type StudioDocument,
} from './document'
import { captureDurableTextRange, reanchorDurableTextRange, type DurableTextRange } from './textRange'

/* ---- the shot list, as anchored passages -----------------------------------
 *
 * ONE ROW PER WRITER-MARKED PASSAGE, on the durable-range substrate comments, exact
 * links and on-screen text already ride (ADR 0025 addendum, the de-personalization
 * pass's item #4). It is deliberately NOT one row per section any more: a section is a
 * whole outline beat, and no shot-list form the trade actually uses keys a row to it —
 * a camera shot list is one row per SHOT, a two-column AV script one row per
 * SYNCHRONISED MOMENT, a documentary paper edit one row per QUOTE
 * (`research/shot-lists-av-scripts-and-paper-edits.md`). What decides where a row
 * exists is the writer marking the passage it covers, not the studio handing every
 * section a row whether anyone wanted one or not.
 *
 * So a shot row is an ANCHORED record, exactly like a screen note: it carries the
 * passage as `anchor.quote` — never a field, so it cannot drift from the script and it
 * detaches visibly when the line is rewritten (ADR 0019) — and its hand-typed fields
 * say what is seen over that passage and where it comes from. Nothing derives footage
 * from the prose: the studio knows the script and knows nothing about the camera.
 * Zero-to-many per section, read back in script order.
 *
 * DELIVERY moved OUT of the row and stays per-SECTION (`deliveries`, below): how a part
 * is performed ("To camera", "Voice-over") is a property of the presenter's mode over a
 * whole section, and FR-U264's canvas gutter marker is per-section by construction. The
 * reason ADR 0036 §2 gave for putting it on the row — "the row already IS this studio's
 * video column, keyed by section" — was exactly the per-section grain this addendum
 * removes, so its home follows the grain, not the row.
 *
 * The column names are still the trade's, with one trap avoided: "Shot Type" already
 * means CAMERA ANGLE in StudioBinder's own template, so the column that says where the
 * picture comes from is "Footage type". `Visual` is Boords' word; `Source` comes from
 * archival/stock and paper-edit practice; `Notes` is universal.
 */

export interface ShotRow {
  id: string
  /** The passage this shot covers. Carries the quote; detaches visibly (ADR 0019). */
  anchor: RangeAnchor
  /** The picture over this passage, in the writer's words. Boords calls it "Visual". */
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
  createdAt: string // ISO
}

/** The blank hand-typed fields a freshly-marked shot row starts with. */
const EMPTY_SHOT_FIELDS = { visual: '', footageType: '', source: '', notes: '' } as const

export type ShotRowField = 'visual' | 'footageType' | 'source' | 'notes'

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
  /**
   * QUOTE CARDS ONLY (ADR 0032, decision D6): which text the card SHOWS.
   *
   * Absent is "the script's words" — the default, and what every card saved before
   * ADR 0032 was — so the default costs nothing on disk and every existing card reads
   * forward as exactly what it already was.
   *
   * `anchor.quote` is untouched by this: it is still the exact words captured from the
   * script and it still detaches by ADR 0019's rules under all three states. ADR 0025's
   * "the quote is never a field" is narrowly revised to what it was protecting — the
   * ANCHOR is never a field; which text the card PRINTS is the writer's choice.
   */
  quoteFrom?: 'source' | 'edited'
  /**
   * QUOTE CARDS ONLY: the writer's own words for the card. Kept (parked) while another
   * state is showing, so switching away and back returns it rather than destroying it —
   * the same posture `ShortPlan` takes toward a plan on an unmarked section.
   */
  quoteText?: string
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
 * things a marked moment needs before it can be cut. Keyed by section, so unmarking a
 * section leaves its plan harmlessly parked rather than destroying it.
 *
 * FOUR fields, and the last two arrived with ADR 0030 for a researched reason: a
 * short's TITLE is its own, kept apart from the caption the way the destination's own
 * data model keeps them apart, and apart again from the parent video's Packaging
 * titles (ADR 0024); and the COVER LINE is the words saying which moment is the
 * cover, because cover choice is genuinely per-short — but this studio holds words,
 * never pictures (ADR 0025), so what it holds is the decision, not the frame.
 *
 * HASHTAGS ARE DELIBERATELY ABSENT. Every platform researched folds them into the
 * caption itself, so a second field would be a duplicate of what `caption` already
 * carries (ADR 0030).
 */

export interface ShortPlan {
  /** The short's own title — not the video's, and not the caption. */
  title: string
  /** How the short opens — its first seconds. */
  hook: string
  /** Which line or moment is the cover, in words. Never an image or a frame number. */
  coverLine: string
  /** The line it is posted with. Hashtags live in here, as they do everywhere else. */
  caption: string
}

export const EMPTY_SHORT_PLAN: ShortPlan = { title: '', hook: '', coverLine: '', caption: '' }

/* ---- the record ----------------------------------------------------------- */

export interface Deliverables {
  /** Shot rows, anchored to the passage each covers, in script order (ADR 0025 addendum). */
  shots?: ShotRow[]
  /**
   * The delivery mark per SECTION — a pack-declared id (`delivery.to-camera-2`, …), how
   * the presenter delivers that part (`FR-U264`, ADR 0036 §2). Keyed by section, blank
   * value keeps no key. It left the shot row when the row stopped being per-section.
   */
  deliveries?: Record<string, string>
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

/**
 * Shot rows, read as an ANCHORED array (ADR 0025 addendum) — the same shape and the
 * same tolerance `readScreenNotes` uses. A legacy per-SECTION `shots` object (a keyed
 * map, from before this addendum) is NOT an array, so it reads as `undefined` here and
 * is folded forward by `migrateLegacyShots`, which has the section bodies this reader
 * deliberately does not.
 */
function readShots(value: unknown): ShotRow[] | undefined {
  if (!Array.isArray(value)) return undefined
  const seen = new Set<string>()
  const rows: ShotRow[] = []
  for (const item of value) {
    if (typeof item !== 'object' || item === null) continue
    const raw = item as Record<string, unknown>
    if (typeof raw.id !== 'string' || !raw.id || seen.has(raw.id)) continue
    if (!isAnchor(raw.anchor) || seen.has(raw.anchor.id)) continue
    seen.add(raw.id)
    seen.add(raw.anchor.id)
    rows.push({
      id: raw.id,
      anchor: structuredClone(raw.anchor),
      visual: readText(raw.visual),
      footageType: readText(raw.footageType),
      source: readText(raw.source),
      notes: readText(raw.notes),
      createdAt: readText(raw.createdAt),
    })
  }
  return rows.length > 0 ? rows : undefined
}

/** The per-section delivery map — a keyed table of non-blank id strings. */
function readDeliveries(value: unknown): Record<string, string> | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (!key.trim()) continue
    const id = readText(item).trim()
    if (id) out[key] = id
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function readShortPlan(value: unknown): ShortPlan | null {
  if (typeof value !== 'object' || value === null) return null
  const raw = value as Record<string, unknown>
  // A plan written before ADR 0030 has no `title` and no `coverLine`; both read as
  // blank, which is exactly "unset", so an older document reads forward unchanged.
  const plan: ShortPlan = {
    title: readText(raw.title),
    hook: readText(raw.hook),
    coverLine: readText(raw.coverLine),
    caption: readText(raw.caption),
  }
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
    const note: ScreenNote = {
      id: raw.id,
      kind,
      anchor: structuredClone(raw.anchor),
      primary: readText(raw.primary),
      secondary: readText(raw.secondary),
      createdAt: readText(raw.createdAt),
    }
    // The two ADR 0032 keys, read TOLERANTLY like everything else here: an unknown
    // value is simply the default rather than a reason a document will not open, and a
    // card written before ADR 0032 has neither key and reads as the script's words.
    // They are quote-card-only, so a lower third carrying them is read past.
    if (kind === 'quote-card') {
      if (raw.quoteFrom === 'source' || raw.quoteFrom === 'edited') note.quoteFrom = raw.quoteFrom
      const quoteText = readText(raw.quoteText)
      if (quoteText) note.quoteText = quoteText
    }
    notes.push(note)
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
  const shots = readShots(value.shots)
  if (shots) next.shots = shots
  const deliveries = readDeliveries(value.deliveries)
  if (deliveries) next.deliveries = deliveries
  const screenNotes = readScreenNotes(value.screenNotes)
  if (screenNotes) next.screenNotes = screenNotes
  const terms = readTerms(value.terms)
  if (terms) next.terms = terms
  const shorts = readKeyed(value.shorts, readShortPlan)
  if (shorts) next.shorts = shorts
  return next
}

/** True when a shot row's hand-typed fields are all blank (its anchor is never blank). */
export function isBlankShotRow(row: Pick<ShotRow, ShotRowField>): boolean {
  return (
    row.visual.trim() === '' && row.footageType.trim() === '' &&
    row.source.trim() === '' && row.notes.trim() === ''
  )
}

export function isBlankShortPlan(plan: ShortPlan): boolean {
  return (
    plan.title.trim() === '' && plan.hook.trim() === '' &&
    plan.coverLine.trim() === '' && plan.caption.trim() === ''
  )
}

export function isBlankTerm(term: PronunciationTerm): boolean {
  return term.term.trim() === '' && term.respelling.trim() === '' && !term.ipa?.trim()
}

/** True when nothing has been written into the deliverables record yet. */
export function isDeliverablesEmpty(deliverables: Deliverables): boolean {
  return (
    deliverables.shots === undefined &&
    deliverables.deliveries === undefined &&
    deliverables.screenNotes === undefined &&
    deliverables.terms === undefined &&
    deliverables.shorts === undefined
  )
}

/* ---- writing the record ---------------------------------------------------- */

/**
 * Drop a key whose map has gone empty, so a record the writer has emptied leaves no
 * `shorts: {}` behind. The `delete` is on a fresh copy, never on the input.
 */
function withKeyed<K extends 'shorts' | 'deliveries'>(
  deliverables: Deliverables,
  key: K,
  map: Record<string, Deliverables[K] extends Record<string, infer V> | undefined ? V : never>,
): Deliverables {
  const next: Deliverables = { ...deliverables }
  if (Object.keys(map).length > 0) next[key] = map as Deliverables[K]
  else delete next[key]
  return next
}

/* ---- shot rows: this section's delivery mark, and per-passage rows ---------- */

/** This section's delivery mark id, or '' when unset. */
export function sectionDelivery(deliverables: Deliverables, sectionId: string): string {
  return deliverables.deliveries?.[sectionId] ?? ''
}

/** Set (or, on a blank value, clear) one section's delivery mark. Residue-free. */
export function setSectionDelivery(
  deliverables: Deliverables,
  sectionId: string,
  value: string,
): Deliverables {
  if (sectionDelivery(deliverables, sectionId) === value.trim()) return deliverables
  const map = { ...(deliverables.deliveries ?? {}) }
  if (value.trim()) map[sectionId] = value.trim()
  else delete map[sectionId]
  return withKeyed(deliverables, 'deliveries', map)
}

/** Patch one field of one shot row, by its own id. A blank-fielded row is KEPT — its
 * anchor is the writer's mark, so unlike the old per-section rows it is not residue. */
export function setShotRowField(
  deliverables: Deliverables,
  rowId: string,
  field: ShotRowField,
  value: string,
): Deliverables {
  const rows = deliverables.shots ?? []
  const index = rows.findIndex((row) => row.id === rowId)
  const current = rows[index]
  if (!current || current[field] === value) return deliverables
  const list = [...rows]
  list[index] = { ...current, [field]: value }
  return { ...deliverables, shots: list }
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

/* ---- shot rows: add, remove, re-anchor -------------------------------------
 *
 * A shot row is anchored exactly like a screen note, so these are its screen-note
 * siblings and detach by identical rules. The CAPTURE happens in `document.ts`
 * (`createShotRow`), through the same one `captureDurableTextRange` implementation.
 */

export interface ShotRowStamp {
  rowId: string
  anchorId: string
  now: string
}

/** A blank-fielded shot row over an already-captured durable range. */
export function makeShotRow(
  sectionId: string,
  stamp: ShotRowStamp,
  captured: DurableTextRange,
): ShotRow {
  return {
    id: stamp.rowId,
    anchor: { ...captured, sectionId },
    ...EMPTY_SHOT_FIELDS,
    createdAt: stamp.now,
  }
}

/**
 * Fold a legacy per-SECTION shot map (from before this addendum) into the anchored shape
 * — the ONE place the migration lives, so the document loader and the `.ktb` importer
 * fold it identically (lossless, deterministic, no `Date`/random).
 *
 * Each old row splits: its DELIVERY becomes the section's delivery mark, and its typed
 * fields become one row anchored over the WHOLE section it described. A section with an
 * empty body (or one the document no longer has) has no passage to anchor to, so its
 * typed fields are dropped — an empty section is not a real beat; its delivery travels.
 * Ids are minted deterministically from the section id, so re-folding is idempotent.
 */
export function foldLegacyShotMap(
  legacy: Record<string, unknown>,
  sectionBodyOf: (sectionId: string) => string | undefined,
  createdAt: string,
): { shots: ShotRow[]; deliveries: Record<string, string> } {
  const str = (value: unknown): string => (typeof value === 'string' ? value : '')
  const shots: ShotRow[] = []
  const deliveries: Record<string, string> = {}
  for (const [sectionId, value] of Object.entries(legacy)) {
    if (!sectionId.trim() || typeof value !== 'object' || value === null) continue
    const fields = value as Record<string, unknown>
    const delivery = str(fields.delivery).trim()
    if (delivery) deliveries[sectionId] = delivery
    const visual = str(fields.visual)
    const footageType = str(fields.footageType)
    const source = str(fields.source)
    const notes = str(fields.notes)
    if (!visual.trim() && !footageType.trim() && !source.trim() && !notes.trim()) continue
    const body = sectionBodyOf(sectionId) ?? ''
    const captured = body.length > 0
      ? captureDurableTextRange(body, 0, body.length, `legacy-shot-anchor:${sectionId}`)
      : null
    if (!captured) continue
    shots.push({
      id: `legacy-shot:${sectionId}`,
      anchor: { ...captured, sectionId },
      visual, footageType, source, notes,
      createdAt,
    })
  }
  return { shots, deliveries }
}

/** Append a shot row, refusing a duplicate row or anchor id. Same reference on refusal. */
export function addShotRow(deliverables: Deliverables, row: ShotRow): Deliverables {
  const rows = deliverables.shots ?? []
  const ids = new Set(rows.flatMap((item) => [item.id, item.anchor.id]))
  if (ids.has(row.id) || ids.has(row.anchor.id)) return deliverables
  return { ...deliverables, shots: [...rows, row] }
}

export function removeShotRow(deliverables: Deliverables, id: string): Deliverables {
  const rows = deliverables.shots ?? []
  if (!rows.some((row) => row.id === id)) return deliverables
  const next: Deliverables = { ...deliverables }
  const remaining = rows.filter((row) => row.id !== id)
  if (remaining.length > 0) next.shots = remaining
  else delete next.shots
  return next
}

export const shotRowsForSection = (
  deliverables: Deliverables,
  sectionId: string,
): ShotRow[] => (deliverables.shots ?? []).filter((row) => row.anchor.sectionId === sectionId)

/** Re-anchor every shot row in one section against its new body — the screen-note move. */
export function reanchorShotRows(deliverables: Deliverables, sectionId: string, nextBody: string): Deliverables {
  const rows = deliverables.shots
  if (!rows) return deliverables
  let changed = false
  const list = rows.map((row) => {
    if (row.anchor.sectionId !== sectionId) return row
    const anchor: RangeAnchor = { ...reanchorDurableTextRange(row.anchor, nextBody), sectionId }
    if (JSON.stringify(anchor) === JSON.stringify(row.anchor)) return row
    changed = true
    return { ...row, anchor }
  })
  return changed ? { ...deliverables, shots: list } : deliverables
}

/** Drop every shot row belonging to a section — the move a Cut makes. */
export function removeShotRowsForSection(deliverables: Deliverables, sectionId: string): Deliverables {
  const rows = deliverables.shots ?? []
  const remaining = rows.filter((row) => row.anchor.sectionId !== sectionId)
  if (remaining.length === rows.length) return deliverables
  const next: Deliverables = { ...deliverables }
  if (remaining.length > 0) next.shots = remaining
  else delete next.shots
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
  field: 'primary' | 'secondary' | 'quoteText',
  value: string,
): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const index = notes.findIndex((note) => note.id === id)
  const current = notes[index]
  if (!current) return deliverables
  if (field === 'quoteText') return setQuoteText(deliverables, notes, index, current, value)
  if (current[field] === value) return deliverables
  const list = [...notes]
  list[index] = { ...current, [field]: value }
  return { ...deliverables, screenNotes: list }
}

/**
 * The writer's own words for a card (ADR 0032). Two rules the plain field above cannot
 * carry: it is residue-free — blanking it deletes the key rather than storing `''` —
 * and TYPING IS THE THIRD STATE, so writing into a card that is showing the script's or
 * the source's words moves it to "your own words" in the same step. That is what the
 * owner's "always editable" condition means: the writer does not choose a mode first
 * and then type, they type.
 *
 * Blanking it does NOT move the card back: an empty text is still the writer's own
 * choice of what the card shows, and silently returning it to a derived state would be
 * the studio overruling a deliberate act.
 */
function setQuoteText(
  deliverables: Deliverables,
  notes: readonly ScreenNote[],
  index: number,
  current: ScreenNote,
  value: string,
): Deliverables {
  const nextFrom = current.kind === 'quote-card' ? 'edited' : current.quoteFrom
  if ((current.quoteText ?? '') === value && current.quoteFrom === nextFrom) return deliverables
  const next: ScreenNote = { ...current }
  if (value) next.quoteText = value
  else delete next.quoteText
  if (nextFrom) next.quoteFrom = nextFrom
  else delete next.quoteFrom
  const list = [...notes]
  list[index] = next
  return { ...deliverables, screenNotes: list }
}

/**
 * Which of the three states a quote card shows (ADR 0032). `'script'` is the default
 * and deletes the key, so an untouched card stays residue-free.
 *
 * The writer's parked `quoteText` is kept through every switch — choosing "your own
 * words" again brings it back. Quote cards only: a lower third has no second source its
 * words could come from, so this is a no-op on one.
 */
export function setScreenNoteQuoteFrom(
  deliverables: Deliverables,
  id: string,
  from: ScreenNoteQuoteState,
): Deliverables {
  const notes = deliverables.screenNotes ?? []
  const index = notes.findIndex((note) => note.id === id)
  const current = notes[index]
  if (!current || current.kind !== 'quote-card') return deliverables
  const value = from === 'script' ? undefined : from
  if (current.quoteFrom === value) return deliverables
  const next: ScreenNote = { ...current }
  if (value) next.quoteFrom = value
  else delete next.quoteFrom
  const list = [...notes]
  list[index] = next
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
  const shots = shotRowsForSection(deliverables, sectionId)
  if (shots.length > 0) slice.shots = structuredClone(shots)
  const delivery = deliverables.deliveries?.[sectionId]
  if (delivery) slice.deliveries = { [sectionId]: delivery }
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
  // The anchored records (screen notes AND shot rows) are restored all-or-nothing on any
  // id clash, the `restoreRangeComments` rule, so a conflicting restore changes nothing.
  const notes = slice.screenNotes ?? []
  const shots = slice.shots ?? []
  const owned = new Set([
    ...(deliverables.screenNotes ?? []).flatMap((note) => [note.id, note.anchor.id]),
    ...(deliverables.shots ?? []).flatMap((row) => [row.id, row.anchor.id]),
  ])
  if (notes.some((note) => note.anchor.sectionId !== sectionId || owned.has(note.id) || owned.has(note.anchor.id))) {
    return deliverables
  }
  if (shots.some((row) => row.anchor.sectionId !== sectionId || owned.has(row.id) || owned.has(row.anchor.id))) {
    return deliverables
  }
  let next: Deliverables = { ...deliverables }
  if (notes.length > 0) next.screenNotes = [...(deliverables.screenNotes ?? []), ...structuredClone(notes)]
  if (shots.length > 0) next.shots = [...(deliverables.shots ?? []), ...structuredClone(shots)]
  const delivery = slice.deliveries?.[sectionId]
  // A value the writer has since set wins: restoring must never overwrite live work.
  if (delivery && !next.deliveries?.[sectionId]) {
    next = withKeyed(next, 'deliveries', { ...(next.deliveries ?? {}), [sectionId]: delivery })
  }
  const short = slice.shorts?.[sectionId]
  if (short && !next.shorts?.[sectionId]) {
    next = withKeyed(next, 'shorts', { ...(next.shorts ?? {}), [sectionId]: short })
  }
  return next
}

/** Drop the per-section keyed records belonging to a section — the other half of a Cut.
 * (Anchored shot rows are dropped by `removeShotRowsForSection`, the screen-note move.) */
export function removeSectionKeyedDeliverables(deliverables: Deliverables, sectionId: string): Deliverables {
  let next = deliverables
  if (next.deliveries?.[sectionId]) {
    const map = { ...next.deliveries }
    delete map[sectionId]
    next = withKeyed(next, 'deliveries', map)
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

/**
 * The exact source-passage link touching this note's words, if there is one.
 *
 * ONE finder, used by both the source LINE (below) and the source WORDS (ADR 0032), so
 * a card can never attribute to one material while quoting another — they would be two
 * similar-looking predicates that could drift apart, which is the duplication ADR 0025
 * refused when it kept one anchor lifecycle for two note kinds.
 */
function linkTouchingNote(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
): MaterialPassageLink | undefined {
  return passageLinks.find(
    (candidate) =>
      candidate.manuscript.sectionId === note.anchor.sectionId &&
      candidate.manuscript.state === 'attached' &&
      note.anchor.state === 'attached' &&
      overlaps(candidate.manuscript, note.anchor),
  )
}

export function screenNoteSource(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
  materialSource: (materialId: string) => string,
): ScreenNoteSource {
  const written = note.secondary.trim()
  if (written) return { text: written, origin: 'written' }
  const link = linkTouchingNote(note, passageLinks)
  const linked = link ? materialSource(link.material.materialId).trim() : ''
  return linked ? { text: linked, origin: 'linked' } : { text: '', origin: 'none' }
}

/* ---- the quote card's displayed TEXT, three labelled states (ADR 0032, D6) ----
 *
 * "What is said" and "what is shown" being different texts is the default shape of the
 * trade, not an edge case: two-column AV scripts, newsroom CG cue lists, lower-third
 * conventions and dedicated prompter modules all keep the graphic's words as an
 * independently authored, independently sourced object from the spoken copy (R2). A
 * presenter paraphrases aloud while the card carries the source's own exact words.
 *
 * So a card's displayed text has THREE states — the script's words (the default), the
 * linked source's Direct quotation (`FR-U166`), and the writer's own — all labelled,
 * all editable, chosen per card by the writer.
 *
 * NOTHING HERE MATCHES OR CHECKS ANYTHING. The script's words and the source's words
 * are never compared, no similarity is computed, neither is suggested because of the
 * other, and no paraphrase is scored (ADR 0004). Recording where words came from is
 * attribution, never a claim that a source or a fact was verified (ADR 0020 §9). And
 * `FR-U251` stays out: a Material's Rights do NOT travel onto a card.
 */

export type ScreenNoteQuoteState = 'script' | 'source' | 'edited'

/** Why the source's exact words cannot be shown. Two reasons, fixed in two places. */
export type QuoteSourceBlock =
  /** No exact passage link touches these words. Fixed by linking. */
  | { reason: 'no-link' }
  /** Linked, but that Material recorded no Direct quotation. Fixed in the Material. */
  | { reason: 'no-quotation'; materialId: string; materialTitle: string }

/** What a linked Material offers a card: its name, and the words it recorded. */
export interface QuoteSourceMaterial {
  materialId: string
  /** The Material's own title. A card says which source it quotes, never an id. */
  title: string
  /** The Direct quotation recorded on it (`FR-U166`). May be empty. */
  quotation: string
}

export interface ScreenNoteQuoteChoice {
  /** What the writer chose. The studio never rewrites this. */
  chosen: ScreenNoteQuoteState
  /**
   * What is actually on the card. It differs from `chosen` only when the source's words
   * went away after they were chosen — and then the card SAYS so rather than printing
   * the script's words as though they were the source's.
   */
  showing: ScreenNoteQuoteState
  /** The text to print. */
  text: string
  /** The script's own captured words. Always available; this is `anchor.quote`. */
  scriptText: string
  /** The source's exact words, when a linked Material records some. */
  source: { materialId: string; materialTitle: string; text: string } | null
  /** Present exactly when `source` is null — the one-sentence reason, with its fix. */
  blocked?: QuoteSourceBlock
  /** The writer's own words, parked even while another state shows. */
  editedText: string
}

/**
 * The one lookup every surface uses to answer "what does the Material this card links
 * to offer it?" — the views, the frames and all three exports, so a card cannot be
 * named one thing on screen and another in the file handed to an editor.
 *
 * An untitled Material gets the same words the Materials list gives it, because a card
 * must say WHICH source it quotes and an empty name says nothing (ADR 0013: internal
 * names never render).
 */
export function quoteSourceLookup(
  materials: readonly MaterialItem[],
): (materialId: string) => QuoteSourceMaterial | null {
  const byId = new Map(materials.map((material) => [material.id, material]))
  return (materialId) => {
    const material = byId.get(materialId)
    if (!material) return null
    return {
      materialId: material.id,
      title: material.title.trim() || 'Untitled material',
      quotation: material.quotation ?? '',
    }
  }
}

/**
 * Which text this card shows, and every text it could show.
 *
 * The source state is DERIVED, never copied: it reads the Material's Direct quotation
 * live through the link, exactly as `screenNoteSource` reads the attribution line. So
 * correcting a source's recorded words updates every card showing them, which is what
 * "show the source's exact words" means. A card that wants a frozen copy is the third
 * state, and the writer reaches it by typing.
 */
export function screenNoteQuote(
  note: ScreenNote,
  passageLinks: readonly MaterialPassageLink[],
  material: (materialId: string) => QuoteSourceMaterial | null,
): ScreenNoteQuoteChoice {
  const scriptText = note.anchor.quote
  const editedText = note.quoteText ?? ''
  const link = linkTouchingNote(note, passageLinks)
  const linked = link ? material(link.material.materialId) : null
  const quotation = linked?.quotation.trim() ?? ''
  const source =
    linked && quotation
      ? { materialId: linked.materialId, materialTitle: linked.title, text: quotation }
      : null
  const blocked: QuoteSourceBlock | undefined = source
    ? undefined
    : linked
      ? { reason: 'no-quotation', materialId: linked.materialId, materialTitle: linked.title }
      : { reason: 'no-link' }

  const chosen: ScreenNoteQuoteState = note.quoteFrom ?? 'script'
  // The chosen state is kept even when it cannot be satisfied — the record keeps what
  // the writer decided and the surface says plainly that the world moved, which is the
  // same posture a detached anchor takes (ADR 0019).
  const showing: ScreenNoteQuoteState = chosen === 'source' && !source ? 'script' : chosen
  const text =
    showing === 'source' ? (source?.text ?? scriptText) : showing === 'edited' ? editedText : scriptText

  const choice: ScreenNoteQuoteChoice = { chosen, showing, text, scriptText, source, editedText }
  if (blocked) choice.blocked = blocked
  return choice
}

/**
 * The one plain sentence a card prints about which words it is showing — on the card,
 * in its frame, in the text list, in the HTML page and in the editor handoff, so a
 * recipient is never left to guess whether a card quotes the script or the source.
 *
 * THIRD PERSON on purpose, and this is the one place the studio's two registers differ
 * deliberately: the chooser is a control the WRITER operates ("your own words"), while
 * this sentence is a fact printed on a card that goes to SOMEBODY ELSE. Same three
 * states, named for whoever is reading them.
 */
export function screenNoteQuoteStatement(choice: ScreenNoteQuoteChoice): string {
  if (choice.chosen === 'source' && choice.showing !== 'source') {
    const why =
      choice.blocked?.reason === 'no-quotation'
        ? `${choice.blocked.materialTitle} no longer records a direct quotation`
        : 'the source link is gone'
    return `Showing the script’s words — the source’s words were chosen but ${why}.`
  }
  if (choice.showing === 'source' && choice.source) {
    return `Showing the source’s exact words, from ${choice.source.materialTitle}.`
  }
  if (choice.showing === 'edited') return 'Showing the writer’s own words.'
  return 'Showing the script’s words.'
}

/* ---- the shot list, as rows ------------------------------------------------ */

export interface ShotListRow {
  /** The shot row's own id — for the view's key, reveal target and edit/remove calls. */
  id: string
  /** The section the marked passage lives in. */
  sectionId: string
  /** 1-based position across the whole list — every published template carries one. */
  ordinal: number
  /** The section's own title, so the reader knows which part of the script this is. */
  sectionTitle: string
  /** The passage this shot covers — `anchor.quote`, the words the writer marked. */
  passage: string
  /** The line has moved out from under the anchor (ADR 0019). Visible, never dropped. */
  detached: boolean
  row: ShotRow
}

/**
 * The shot list this script makes: one row per WRITER-MARKED passage (ADR 0025
 * addendum), in script order — walked section by section, and within a section by where
 * the mark falls. A row whose section is gone is inert but kept (dropping it would
 * destroy words the writer typed), listed last with its section named "Section removed".
 * A section with no marked passages has no rows: who decides a row exists is the writer.
 */
export function shotListRows(doc: StudioDocument, deliverables: Deliverables): ShotListRow[] {
  const rows = deliverables.shots ?? []
  const bySection = new Map<string, ShotRow[]>()
  for (const row of rows) {
    const list = bySection.get(row.anchor.sectionId) ?? []
    list.push(row)
    bySection.set(row.anchor.sectionId, list)
  }
  const out: ShotListRow[] = []
  let ordinal = 0
  const push = (row: ShotRow, sectionTitle: string): void => {
    ordinal += 1
    out.push({
      id: row.id,
      sectionId: row.anchor.sectionId,
      ordinal,
      sectionTitle,
      passage: row.anchor.quote,
      detached: row.anchor.state !== 'attached',
      row,
    })
  }
  for (const section of doc.sections) {
    const list = bySection.get(section.id)
    if (!list) continue
    bySection.delete(section.id)
    // Attached first, in the order the marks fall; a detached row's `start` is stale, so
    // it keeps its place in the section rather than jumping the queue on a dead number.
    list.sort((a, b) => Number(a.anchor.state !== 'attached') - Number(b.anchor.state !== 'attached') || a.anchor.start - b.anchor.start)
    for (const row of list) push(row, section.title || 'Untitled section')
  }
  // Whatever is left is anchored to a section this document no longer has — inert, kept.
  for (const list of bySection.values()) {
    for (const row of list) push(row, 'Section removed')
  }
  return out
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
  const deliveries = remapKeyed(deliverables.deliveries)
  if (deliveries) next.deliveries = deliveries
  const shorts = remapKeyed(deliverables.shorts)
  if (shorts) next.shorts = shorts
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
  if (deliverables.terms) {
    next.terms = deliverables.terms.map((term) => ({ ...term, id: mapOwnedId(term.id) }))
  }
  return next
}
