/**
 * What an act on every document of the job does to them: a word renamed (ADR 0225), a keyword
 * renamed, and every keyword read with its places (ADR 0229); and what an Arabic operation does
 * to the open one (ADR 0174).
 *
 * It loads when a writer renames, opens Keywords or runs an operation, not at the start (ADR 0129's method, the seam
 * `projectLanguageAct.ts` uses): `StudioProvider` imports it then.
 */
import { renameKeywordInDocuments, renameTermInDocuments, type StudioDocument, type TermRenameInput, type TermRenamePlace, type TermRenameResult } from '@katib/core'
import type { ChangeEveryDocument, JobWideOutcome, NamesEdit } from './StudioProvider'

export { applyArabicOperation, jobKeywordPlaces } from '@katib/core'

const nowIso = () => new Date().toISOString()
const TRANSFORMS = { renameKeywordInDocuments, renameTermInDocuments }

/** What one job-wide act has to say for itself: its change, and the word for what it changes. */
export interface JobWideChange {
  /** The pure per-document transform — the one line that differs between the acts. */
  change: (acts: typeof TRANSFORMS, documents: readonly TermRenameInput[]) => TermRenameResult[]
  /** What becomes of the project's names with it. */
  names?: NamesEdit
  /** What it renames, in the two lines under the row: the read itself failed and nothing was
   *  attempted, or documents changed and could not be saved. */
  what: 'word' | 'keyword'
}

/** The studio, as the loop needs it. */
interface Door {
  open: () => StudioDocument | null
  load: () => Promise<TermRenameInput[]>
  names: (edit: NamesEdit, coalesceKey?: string) => void
  apply: (run: (doc: StudioDocument) => StudioDocument, options?: { coalesceKey?: string }) => unknown
  save: (doc: StudioDocument) => Promise<void>
  leftOpen: (id: string) => boolean
  keep: (doc: StudioDocument) => unknown
  wordsLeft: (was: StudioDocument, savedAt: string, change: (doc: StudioDocument) => StudioDocument) => void
  refresh: () => Promise<unknown>
}

/** Every document of the job changed; why it is written so is over `loadTheJob` in `StudioProvider`. */
export async function changeEveryDocument({ change: changeWith, names, what }: JobWideChange, door: Door): Promise<JobWideOutcome> {
  const change: ChangeEveryDocument = (documents) => changeWith(TRANSFORMS, documents)
  const active = door.open()
  if (!active) return { changed: [], failure: null }
  let places: TermRenameResult[] = []
  const was = new Map<string, StudioDocument>()
  try {
    const job = await door.load()
    for (const { document } of job) was.set(document.id, document)
    places = change(job)
  } catch {
    return { changed: [], failure: `Sorry, that ${what} could not be changed.` }
  }
  // The list and the open document first, in one tick and under one key: one step of the ledger.
  const step = names && { coalesceKey: `lexicon:merge:${nowIso()}` }
  if (names) door.names(names, step?.coalesceKey)
  const open = places.find((place) => place.id === active.id)
  if (open)
    // The document core already built is the one to keep, exactly as the Arabic
    // sweep keeps its own; the recompute is only for a document that moved
    // underneath us between the read and the press.
    door.apply(
      (cur) => (cur === active ? open.document : (change([{ document: cur, title: cur.title }])[0]?.document ?? cur)),
      step,
    )
  const done: TermRenamePlace[] = []
  let failed = 0
  for (const place of places) {
    try {
      if (place !== open) {
        const stamped = { ...place.document, updatedAt: nowIso() }
        await door.save(stamped)
        if (!door.leftOpen(place.id)) door.keep(stamped)
        door.wordsLeft(was.get(place.id)!, stamped.updatedAt, (left) => change([{ document: left, title: place.title }])[0]?.document ?? left)
      }
      done.push({ id: place.id, title: place.title, count: place.count })
    } catch {
      failed += 1
    }
  }
  await door.refresh()
  return { changed: done, failure: failed > 0 ? `${failed === 1 ? 'One document' : `${failed} documents`} could not be saved with the new ${what}.` : null }
}
