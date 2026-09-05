import { emptyTakes, type DocTakes } from '@katib/core'
import { readJsonStrict, writeJsonVerified } from './verifiedLocalStore'

/**
 * Takes store — the alternate versions filed against a document's sections (surface
 * brief 001). A sibling of `versionsStore.ts` and `cutsStore.ts` in every respect: its
 * OWN localStorage key, independent of the document store and of whichever adapter
 * (localStorage / IndexedDB) holds the live documents, and the same single-key /
 * try-catch posture — a full or blocked localStorage must never throw and must never
 * break editing.
 *
 * Unlike those two, a document's entry is not a plain list: it is the whole `DocTakes`
 * record (its anchors AND its takes), because a take is filed against an anchor, not a
 * section id — see `@katib/core`'s `takes.ts` for why. The re-pinning pass that keeps
 * those anchors attached is pure core logic; this file only reads and writes it.
 */
export const TAKES_KEY = 'katib.takes.v1'

function readAll(): Record<string, DocTakes> {
  try {
    const raw = localStorage.getItem(TAKES_KEY)
    return raw ? (JSON.parse(raw) as Record<string, DocTakes>) : {}
  } catch {
    return {}
  }
}

function writeAll(map: Record<string, DocTakes>): void {
  try {
    localStorage.setItem(TAKES_KEY, JSON.stringify(map))
  } catch {
    // A full or blocked localStorage must never break editing — the durable document
    // save already protects the live manuscript; the takes list is best-effort.
  }
}

/**
 * Everything filed against a document. Always returns a usable record: an entry that
 * is missing — or was written by an older/garbled build — reads as "nothing yet"
 * rather than throwing into the editor.
 */
export function readTakes(docId: string): DocTakes {
  const found = readAll()[docId]
  if (!found || !Array.isArray(found.anchors) || !Array.isArray(found.takes)) {
    return emptyTakes()
  }
  // A take written before ADR 0194 carries neither a name nor a note. The OPEN
  // document gets them read forward by `migrateDocTakes` on every settle; this is the
  // other way in — a document read for a hand-off without ever being opened — so the
  // same defaults are applied here rather than leaving one reader to guard for
  // `undefined` that no other reader has to.
  return {
    anchors: found.anchors,
    takes: found.takes.map((take) =>
      take.name !== undefined && take.note !== undefined
        ? take
        : { ...take, name: take.name ?? '', note: take.note ?? '' },
    ),
  }
}

/** Replace everything filed against a document. */
export function writeTakes(docId: string, takes: DocTakes): void {
  const all = readAll()
  all[docId] = takes
  writeAll(all)
}

/** Drop everything filed against a document — used when the document itself is deleted. */
export function clearTakes(docId: string): void {
  const all = readAll()
  delete all[docId]
  writeAll(all)
}

export function readTakesState(): Record<string, DocTakes> {
  return readJsonStrict(TAKES_KEY, {})
}

export function writeTakesStateVerified(state: Record<string, DocTakes>): void {
  writeJsonVerified(TAKES_KEY, state)
}

export function writeTakesVerified(docId: string, takes: DocTakes): void {
  const all = readTakesState()
  if (takes.anchors.length === 0 && takes.takes.length === 0) delete all[docId]
  else all[docId] = takes
  writeTakesStateVerified(all)
}

/**
 * The loud, never-silent line for takes whose section could not be found again (ADR
 * 0008/0011: a failed re-pin is surfaced, never swallowed and never silently moved).
 * Plain writer language — no anchor, no matcher, no re-pin.
 */
export function lostTakesMessage(count: number): string {
  return count === 1
    ? '1 take lost its place — its text is kept in Takes for this document.'
    : `${count} takes lost their place — their text is kept in Takes for this document.`
}
