import {
  emptyTakes,
  type DocumentRepository,
  type DocumentSummary,
  type DocumentVersion,
  type DocTakes,
  type StudioDocument,
} from '@katib/core'
import { clearBackup } from './crashBackup'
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

export function listTrash(): TrashRecord[] {
  return Object.values(readAll()).sort((a, b) => b.deletedAt.localeCompare(a.deletedAt))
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
  return listTrash().map(({ document, deletedAt }) => ({
    id: document.id,
    title: document.title,
    formatId: document.formatId,
    status: document.status,
    projectId: document.projectId,
    updatedAt: document.updatedAt,
    deletedAt: typeof deletedAt === 'string' ? deletedAt : '',
    wordCount: document.sections.reduce(
      (total, section) => total + `${section.title} ${section.body}`.trim().split(/\s+/u).filter(Boolean).length,
      0,
    ),
  }))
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

export function eraseTrashPermanently(id: string): void {
  const records = readAll()
  if (!records[id]) return
  delete records[id]
  writeAll(records)
}
