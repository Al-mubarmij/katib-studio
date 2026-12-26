import {
  emptyTakes,
  type DocumentRepository,
  type DocumentSummary,
  type DocumentVersion,
  type DocTakes,
  type StudioDocument,
} from '@katib/core'
import { clearBackup } from './crashBackup'
import { readableSummary } from './librarySummaries'
import { type Cut, readCutsState, writeCutsStateVerified } from './cutsStore'
import { readTakesState, writeTakesStateVerified } from './takesStore'
import { readVersionsState, writeVersionsStateVerified } from './versionsStore'
import { readJsonStrict, writeJsonVerified } from './verifiedLocalStore'

export const TRASH_KEY = 'katib.trash.v1'

export interface TrashRecord {
  id: string
  deletedAt: string
  state: 'prepared' | 'trashed'
  document: StudioDocument
  versions: DocumentVersion[]
  cuts: Cut[]
  takes: DocTakes
}

function readAll(): Record<string, TrashRecord> {
  return readJsonStrict(TRASH_KEY, {})
}

function writeAll(records: Record<string, TrashRecord>): void {
  writeJsonVerified(TRASH_KEY, records)
}

/** When a record went to Trash; empty for one that never said (READ-FORWARD, below). */
function deletedAtOf(record: TrashRecord): string {
  return typeof record.deletedAt === 'string' ? record.deletedAt : ''
}

export function listTrash(): TrashRecord[] {
  return Object.values(readAll()).sort((a, b) => deletedAtOf(b).localeCompare(deletedAtOf(a)))
}

/**
 * A trashed document as the Library lists it: the ordinary summary plus WHEN it was
 * trashed.
 *
 * `deletedAt` has been on the record since Trash shipped (`moveToTrash` stamps it, and
 * `listTrash` already sorts by it) — it simply never reached the row, so two documents
 * with the same name sat side by side with nothing to tell them apart and an
 * irreversible Erase next to each. Nothing is written or migrated to fix that; the field
 * is just carried through.
 *
 * READ-FORWARD: a record written before the field existed, or one hand-edited since,
 * has no `deletedAt`. `readJsonStrict` is a plain parse and validates nothing, so that
 * is a real possibility and it reads as an empty string here — the row then prints no
 * time rather than inventing one (ADR 0004).
 */
export type TrashSummary = DocumentSummary & { deletedAt: string }

export function trashSummaries(): TrashSummary[] {
  const rows: TrashSummary[] = []
  for (const record of listTrash()) {
    // The Library's own row (`librarySummaries.ts`), so one document reads the same in both.
    // A record whose document cannot be read is left out, and left in the Trash (L13).
    const row = readableSummary(record.document)
    if (!row) continue
    rows.push({
      id: row.id,
      title: row.title,
      formatId: row.formatId,
      status: row.status,
      projectId: row.projectId,
      updatedAt: row.updatedAt,
      deletedAt: deletedAtOf(record),
      wordCount: row.wordCount,
    })
  }
  return rows
}

function removeDocumentSideState(id: string): void {
  const versions = readVersionsState()
  delete versions[id]
  writeVersionsStateVerified(versions)
  const cuts = readCutsState()
  delete cuts[id]
  writeCutsStateVerified(cuts)
  const takes = readTakesState()
  delete takes[id]
  writeTakesStateVerified(takes)
  clearBackup(id)
}

export async function moveToTrash(
  document: StudioDocument,
  repository: DocumentRepository,
  deletedAt: string,
): Promise<void> {
  const records = readAll()
  const record: TrashRecord = {
    id: document.id,
    deletedAt,
    state: 'prepared',
    document: structuredClone(document),
    versions: structuredClone(readVersionsState()[document.id] ?? []),
    cuts: structuredClone(readCutsState()[document.id] ?? []),
    takes: structuredClone(readTakesState()[document.id] ?? emptyTakes()),
  }
  records[document.id] = record
  writeAll(records)
  await repository.delete(document.id)
  if (await repository.get(document.id)) throw new Error('document remained after Trash move')
  removeDocumentSideState(document.id)
  records[document.id] = { ...record, state: 'trashed' }
  writeAll(records)
}

/** Finish or cancel an interrupted prepared Trash move without losing either copy. */
export async function recoverTrash(repository: DocumentRepository): Promise<void> {
  const records = readAll()
  let changed = false
  for (const [id, record] of Object.entries(records)) {
    if (record.state !== 'prepared') continue
    const active = await repository.get(id)
    if (active) {
      delete records[id]
    } else {
      removeDocumentSideState(id)
      records[id] = { ...record, state: 'trashed' }
    }
    changed = true
  }
  if (changed) writeAll(records)
}

export async function restoreFromTrash(id: string, repository: DocumentRepository): Promise<void> {
  const records = readAll()
  const record = records[id]
  if (!record) return
  await repository.save(record.document)
  writeVersionsStateVerified({ ...readVersionsState(), [id]: record.versions })
  writeCutsStateVerified({ ...readCutsState(), [id]: record.cuts })
  const takes = readTakesState()
  if (record.takes.anchors.length > 0 || record.takes.takes.length > 0) takes[id] = record.takes
  else delete takes[id]
  writeTakesStateVerified(takes)
  const readBack = await repository.get(id)
  if (!readBack || JSON.stringify(readBack) !== JSON.stringify(record.document)) {
    throw new Error('restored document could not be verified')
  }
  delete records[id]
  writeAll(records)
}

/** Every record as `change` answers it, written back when one differs (C9-4: what is deleted for
 *  good leaves the Trash too). */
export function rewriteTrash(change: (record: TrashRecord) => TrashRecord): void {
  const records = readAll()
  const next = Object.fromEntries(Object.entries(records).map(([id, record]) => [id, change(record)]))
  if (Object.keys(records).some((id) => next[id] !== records[id])) writeAll(next)
}

export function eraseTrashPermanently(id: string): void {
  const records = readAll()
  if (!records[id]) return
  delete records[id]
  writeAll(records)
}
