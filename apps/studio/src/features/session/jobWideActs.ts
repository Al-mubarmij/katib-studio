/**
 * What an act on every document of the job does to them: a word renamed (ADR 0225), a keyword
 * renamed, and every keyword read with its places (ADR 0229); and what an Arabic operation does
 * to the open one (ADR 0174).
 *
 * It loads when a writer renames, opens Keywords or runs an operation, not at the start (ADR 0129's method, the seam
 * `projectLanguageAct.ts` uses): `StudioProvider` imports it then.
 */
import { renameKeywordInDocuments, renameTermInDocuments, type Section, type StudioDocument, type TermRenameInput, type TermRenamePlace, type TermRenameResult } from '@katib/core'
import { goneOut } from '@katib/core/goneOut'
import { untilsOf, usualAfter } from '@katib/core/lastDay'
import { formatFor } from '@katib/packs'
import { isFinal } from '@/shared/outWords'
import type { ChangeEveryDocument, JobWideOutcome, NamesEdit } from './StudioProvider'

export { applyArabicOperation, jobKeywordPlaces } from '@katib/core'

const nowIso = () => new Date().toISOString()
const TRANSFORMS = {
  renameKeywordInDocuments,
  renameTermInDocuments: (documents: readonly TermRenameInput[], from: string, to: string) => renameTermInDocuments(documents.filter(({ document }) => !isFinal(document)), from, to),
}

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
  /** Sends what a shared project holds back for its next batch. */
  send: () => unknown
}

/** A change of words across the job: a page that has gone out keeps the words people read (ADR 0259 point 8), and
 *  the usual words under ones that stand until a day are changed with the rest. A page marked Final is changed
 *  where the writer ticked it and nowhere else (`passedByRename.ts`). */
const changeWords = (change: ChangeEveryDocument): ChangeEveryDocument => (documents) => {
  const rows = documents.filter(({ document }) => !goneOut(document, formatFor(document.formatId)))
  const done = new Map(change(rows).map((one) => [one.id, one]))
  return rows.flatMap(({ document, title }) => {
    const one = done.get(document.id)
    const held = untilsOf(document).flatMap(({ all }) => all)
    if (held.length === 0 || isFinal(document)) return one ?? []
    const under = { ...document, title: '', sections: held.map(({ id, words }): Section => ({ id, title: '', body: words })) }
    const [usual] = change([{ document: under, title }])
    if (!one && !usual) return []
    const words = new Map((usual?.document.sections ?? []).map(({ id, body }) => [id, body]))
    return { id: document.id, title, count: (one?.count ?? 0) + (usual?.count ?? 0), document: usualAfter(document, one?.document ?? document, words) }
  })
}

/** Every document of the job changed; why it is written so is over `loadTheJob` in `StudioProvider`. */
export async function changeEveryDocument({ change: changeWith, names, what }: JobWideChange, door: Door): Promise<JobWideOutcome> {
  const all: ChangeEveryDocument = (documents) => changeWith(TRANSFORMS, documents)
  const change = what === 'word' ? changeWords(all) : all
  const active = door.open()
  if (!active) return { changed: [], failure: null }
  let places: TermRenameResult[] = []
  let left = false
  const was = new Map<string, StudioDocument>()
  try {
    const job = await door.load()
    for (const { document } of job) was.set(document.id, document)
    places = change(job)
    left = what === 'word' && places.length === 0 && change(job.map((row) => ({ ...row, document: { ...row.document, status: 'draft', episodeStage: undefined } }))).length > 0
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
  door.send() // at once, as any act on several pages (`pagesAct.ts`)
  await door.refresh()
  return { changed: done, ...(left && { left }), failure: failed > 0 ? `${failed === 1 ? 'One document' : `${failed} documents`} could not be saved with the new ${what}.` : null }
}
