import { type Section } from '@katib/core'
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
export function makeCut(docId: string, section: Section, cutAt: string): Cut {
  return {
    id: crypto.randomUUID(),
    docId,
    section: structuredClone(section),
    title: section.title,
    preview: previewOf(section.body),
    cutAt,
  }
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
