import {
  isDeliverablesEmpty,
  type BreathMark,
  type Deliverables,
  type HeldBeat,
  type Lineage,
  type MaterialPassageLink,
  type RangeComment,
  type Section,
} from '@katib/core'
import { readJsonStrict, writeJsonVerified } from './verifiedLocalStore'

/**
 * Cuts store — the "nothing is lost" tray. When a section is removed it is not truly
 * deleted: a copy is kept here so it can be searched and dragged/restored back later,
 * long after the 6-second undo toast has gone. This is the PERSISTENT layer beyond
 * that toast — the two coexist.
 *
 * Kept in localStorage under its OWN key, independent of the document store and of the
 * version-history store — and it mirrors `versionsStore.ts`'s single-key/try-catch
 * style exactly: a full or blocked localStorage must never throw and must never break
 * editing. The tray is best-effort by design (the durable document save already
 * protects the live manuscript).
 */
export const CUTS_KEY = 'katib.cuts.v1'

/** Newest cuts are kept first (index 0); older ones are dropped past this cap. */
const MAX_CUTS_PER_DOC = 50

/** How many characters of the removed section's body to keep as a browsable preview. */
const PREVIEW_MAX = 120

/**
 * One removed section, kept so it can be found and restored. `section` is the whole
 * thing (restored verbatim); `title`/`preview` are cheap, pre-computed snapshots so
 * the tray can list and SEARCH without re-deriving them on every render.
 */
export interface Cut {
  id: string
  docId: string
  section: Section
  title: string
  preview: string
  cutAt: string // ISO
  /**
   * WHERE IT WAS, so putting it back puts it back (N10).
   *
   * The undo TOAST has always restored a removed section to its original position, because
   * it holds the index it just removed from. The Cuts TRAY appended to the end, because
   * the Cut record never carried one — so the same act had two outcomes depending on which
   * door the writer used, and the one that lost the position was the durable one.
   *
   * Optional and never backfilled: a Cut recorded before this has no position, reads as
   * "put it at the end", and behaves exactly as it did — the lossless-migration posture
   * ADR 0023 set for `projectTypeId` and ADR 0037 for the brief. `insertSectionAt` already
   * clamps, so an index past the end of a document that has since changed is not a special
   * case here.
   */
  atIndex?: number
  heldBeats?: HeldBeat[]
  comments?: RangeComment[]
  /** Breath marks owned by the removed Section (ADR 0091 piece 2), preserved and restored with it. */
  breathMarks?: BreathMark[]
  links?: Lineage[]
  passageLinks?: MaterialPassageLink[]
  /**
   * The deliverables that belonged to this section — its shot row, its short plan and
   * its on-screen text / quote cards (ADR 0025). Kept for the same reason its comments
   * and links are: a removed section is never truly deleted, so restoring it has to
   * bring back everything that was hanging off it.
   */
  deliverables?: Deliverables
}

/** A one-line, whitespace-collapsed preview of a section body, capped for the list. */
export function previewOf(body: string): string {
  const collapsed = body.replace(/\s+/g, ' ').trim()
  return collapsed.length > PREVIEW_MAX ? `${collapsed.slice(0, PREVIEW_MAX)}…` : collapsed
}

/**
 * Build a Cut from a section about to be removed. The section is deep-cloned so later
 * edits to the live document can never mutate the stored copy (mirrors `makeVersion`).
 */
export function makeCut(
  docId: string,
  section: Section,
  cutAt: string,
  /** Where the section sat when it was removed. See `Cut.atIndex`. */
  atIndex: number | undefined,
  heldBeats: readonly HeldBeat[] = [],
  comments: readonly RangeComment[] = [],
  links: readonly Lineage[] = [],
  passageLinks: readonly MaterialPassageLink[] = [],
  deliverables: Deliverables = {},
  breathMarks: readonly BreathMark[] = [],
): Cut {
  const cut: Cut = {
    id: crypto.randomUUID(),
    docId,
    section: structuredClone(section),
    title: section.title,
    preview: previewOf(section.body),
    cutAt,
  }
  if (atIndex !== undefined) cut.atIndex = atIndex
  if (heldBeats.length > 0) cut.heldBeats = structuredClone([...heldBeats])
  if (comments.length > 0) cut.comments = structuredClone([...comments])
  if (breathMarks.length > 0) cut.breathMarks = structuredClone([...breathMarks])
  if (links.length > 0) cut.links = structuredClone([...links])
  if (passageLinks.length > 0) cut.passageLinks = structuredClone([...passageLinks])
  if (!isDeliverablesEmpty(deliverables)) cut.deliverables = structuredClone(deliverables)
  return cut
}

/** The Cuts a list shows: those of one moment are a row of a table (`removeSection`), and stand as one,
 *  with the words of all its parts. Each has its own index, so they come in the order they stood. */
export function cutsByRow(cuts: readonly Cut[]): Cut[] {
  const rows = new Map<string, Cut>()
  for (const cut of cuts) {
    // The newest is first, so each is a part from before the ones already read.
    const after = rows.get(cut.cutAt)
    const body = [cut.section.body, after?.section.body].filter(Boolean).join('\n\n')
    rows.set(cut.cutAt, after ? { ...cut, section: { ...cut.section, body }, preview: previewOf(body) } : cut)
  }
  return [...rows.values()]
}

function readAll(): Record<string, Cut[]> {
  try {
    const raw = localStorage.getItem(CUTS_KEY)
    return raw ? (JSON.parse(raw) as Record<string, Cut[]>) : {}
  } catch {
    return {}
  }
}

function writeAll(map: Record<string, Cut[]>): void {
  try {
    localStorage.setItem(CUTS_KEY, JSON.stringify(map))
  } catch {
    // A full or blocked localStorage must never break editing — the durable document
    // save already protects the work; the Cuts tray is best-effort.
  }
}

/** Record a cut, newest-first, capped at MAX_CUTS_PER_DOC (oldest dropped). */
export function appendCut(cut: Cut): void {
  const all = readAll()
  const existing = all[cut.docId] ?? []
  all[cut.docId] = [cut, ...existing].slice(0, MAX_CUTS_PER_DOC)
  writeAll(all)
}

/** Required by Section removal: write and read back before live words/beats may leave. */
export function appendCutVerified(cut: Cut): void {
  const all = readCutsState()
  const existing = all[cut.docId] ?? []
  all[cut.docId] = [cut, ...existing].slice(0, MAX_CUTS_PER_DOC)
  writeCutsStateVerified(all)
  const stored = readCutsState()[cut.docId]?.find((record) => record.id === cut.id)
  if (!stored || JSON.stringify(stored) !== JSON.stringify(cut)) {
    throw new Error('Cut could not be verified')
  }
}

/** All cuts for a document, newest first. Empty array if none exist. */
export function listCuts(docId: string): Cut[] {
  return readAll()[docId] ?? []
}

/** Drop a single cut by id, regardless of which document it belongs to. No-op if unknown. */
export function removeCut(cutId: string): void {
  const all = readAll()
  let changed = false
  for (const docId in all) {
    const list = all[docId]
    if (!list) continue
    const next = list.filter((c) => c.id !== cutId)
    if (next.length !== list.length) {
      all[docId] = next
      changed = true
    }
  }
  if (changed) writeAll(all)
}

export function removeCutVerified(cutId: string): void {
  const all = readCutsState()
  let changed = false
  for (const docId in all) {
    const records = all[docId]
    if (!records) continue
    const next = records.filter((cut) => cut.id !== cutId)
    if (next.length !== records.length) {
      if (next.length === 0) delete all[docId]
      else all[docId] = next
      changed = true
    }
  }
  if (!changed) return
  writeCutsStateVerified(all)
  if (Object.values(readCutsState()).some((records) => records.some((cut) => cut.id === cutId))) {
    throw new Error('Cut remained after verified removal')
  }
}

/** Drop every cut for a document — used when the document itself is deleted. */
export function clearCuts(docId: string): void {
  const all = readAll()
  delete all[docId]
  writeAll(all)
}

export function readCutsState(): Record<string, Cut[]> {
  return readJsonStrict(CUTS_KEY, {})
}

export function writeCutsStateVerified(state: Record<string, Cut[]>): void {
  writeJsonVerified(CUTS_KEY, state)
}

export function replaceCutsVerified(docId: string, cuts: readonly Cut[]): void {
  const all = readCutsState()
  if (cuts.length === 0) delete all[docId]
  else all[docId] = [...cuts]
  writeCutsStateVerified(all)
}

/** Verified per-document replacement with rollback when a post-write check fails. */
export function replaceCutsVerifiedAtomic(docId: string, cuts: readonly Cut[]): void {
  const before = structuredClone(listCuts(docId))
  try {
    replaceCutsVerified(docId, cuts)
  } catch (cause) {
    if (JSON.stringify(listCuts(docId)) !== JSON.stringify(before)) {
      try { replaceCutsVerified(docId, before) } catch { /* verified below */ }
    }
    if (JSON.stringify(listCuts(docId)) !== JSON.stringify(before)) {
      throw new Error('Cuts replacement failed and rollback could not be verified', { cause })
    }
    throw cause
  }
}
