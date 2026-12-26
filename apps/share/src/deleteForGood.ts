/**
 * DELETE FOR GOOD, ON THE SERVER (ADR 0259 point 2): a material, its file and the links to it
 * leave everything this project's object and its buckets hold. What each thing is without them is
 * `@katib/core/deleteForGood`; here is where they stand on the server, and in which order they go.
 *
 * TWO STEPS, SO A CRASH LEAVES IT WHOLE OR GONE. The first is one transaction on the object's own
 * storage (`deleteFromStore`): the records, the saved versions kept among them and the change log
 * lose the materials, and each one's id, who deleted it and when are written down
 * (`deletedMaterials`), with a note that the second step is owed (`DELETING`). The second
 * (`finishDeleting`) writes the records of every version of the history again without them and
 * deletes the files from R2. It can be done twice, so the note stays until it is over, and the
 * object's alarm takes it up again after a crash or a failure.
 *
 * FROM THE FIRST STEP ON, whatever comes in is read against the list (`changesWithoutDeleted`): a
 * device that was away, an old tab and a version of its own that a studio keeps bring none of it
 * back, and a file by a deleted key is neither taken nor given.
 *
 * WHAT THIS CANNOT REACH is said to the writer before they press: a copy somebody downloaded, and
 * for 30 days the server's own backups (ADR 0240 §3: the object's point-in-time recovery, and the
 * copy of a deleted file, `COPY_KEPT_DAYS`).
 */
import type { MaterialItem } from '@katib/core'
import { collectionsWithout, deletionOf, goneMaterials, recordWithout, withoutMaterials, type DeletedMaterial, type GoneMaterials } from '@katib/core/deleteForGood'
import { DELETED_MATERIALS_COLLECTION, isId, nextRecordState, type RecordOp, type RecordProperties, type RecordsCollections, type RecordState } from '@katib/core/sharedProject'
import type { HistoryBucket } from './projectRoom'
import { storedBytes, type ProjectRoomStore } from './projectRoomStore'

/** Set while the history and the files still have to follow (`meta`). */
export const DELETING = 'deleting_materials'

/** The most materials one request names. */
const MOST_AT_ONCE = 100

/** What the studio asks to delete: the material's id, and the key of its file where it knows one. */
export type AskedToDelete = Pick<DeletedMaterial, 'id' | 'files'>

/** The request's body, checked strictly: `{ materials: [{ id, files? }] }`. */
export function readAskedToDelete(value: unknown): AskedToDelete[] | null {
  const list = typeof value === 'object' && value !== null ? (value as { materials?: unknown }).materials : null
  if (!Array.isArray(list) || list.length === 0 || list.length > MOST_AT_ONCE) return null
  const out: AskedToDelete[] = []
  for (const item of list as unknown[]) {
    if (typeof item !== 'object' || item === null) return null
    const { id, files = [] } = item as { id?: unknown; files?: unknown }
    if (!isId(id) || !Array.isArray(files) || !files.every(isId)) return null
    out.push({ id, files })
  }
  return out
}

/** What this project has deleted for good, or `null` for nothing. */
export function deletedHere(store: ProjectRoomStore): GoneMaterials | null {
  const deleted = store.recordsOf(DELETED_MATERIALS_COLLECTION)
  return deleted.length === 0 ? null : goneMaterials(deleted.map(({ properties }) => properties as unknown as DeletedMaterial))
}

/**
 * The changes of a frame as they may be kept: one that holds nothing deleted for good is itself;
 * a version or a Cut goes on without what it carried of it; a record that is the material, or
 * rests on it, becomes a delete, so the studio that sent it lets go of it too. Left out are a
 * change to a record that is no longer there, whose words the log would keep, and one that would
 * turn a record that stays into one that is gone (its file put back to an earlier one).
 */
export function changesWithoutDeleted(ops: readonly RecordOp[], record: (collection: string, id: string) => RecordState | undefined, gone: GoneMaterials): RecordOp[] {
  const states = new Map<string, RecordState | undefined>()
  const kept: RecordOp[] = []
  for (const op of ops) {
    const name = recordName(op.collection, op.id)
    const current = states.has(name) ? states.get(name) : record(op.collection, op.id)
    const next = withoutDeleted(op, current && !current.deleted ? current.properties : null, gone)
    if (!next) continue
    states.set(name, nextRecordState(current, next))
    kept.push(next)
  }
  return kept
}

function withoutDeleted(op: RecordOp, now: RecordProperties | null, gone: GoneMaterials): RecordOp | null {
  if (op.op === 'delete') return op
  if (op.op === 'set' && !now) return null
  if (recordWithout(op.collection, { ...now, ...op.properties }, gone) === null) return now ? null : { op: 'delete', collection: op.collection, id: op.id }
  const properties = withoutMaterials(op.properties, gone)
  return properties === op.properties ? op : { ...op, properties }
}

const MATERIALS = ['materials', 'sharedMaterials'] as const
const recordName = (collection: string, id: string) => JSON.stringify([collection, id])

const materialsIn = (collections: RecordsCollections): MaterialItem[] =>
  MATERIALS.flatMap((collection) => Object.values(collections[collection] ?? {}) as unknown as MaterialItem[])

/** The materials of a saved version kept among the records: its whole document is in it. */
const materialsOfVersion = (properties: RecordProperties): MaterialItem[] => (properties.snapshot as { materials?: MaterialItem[] } | undefined)?.materials ?? []

/** Where the project's records at each moment of its history are kept. */
const recordsPrefix = (projectId: string) => `${projectId}/records/`

async function eachRecordsSnapshot(history: HistoryBucket, projectId: string, take: (key: string, text: string) => Promise<void> | void): Promise<void> {
  let cursor: string | null = null
  do {
    const page: { keys: string[]; cursor: string | null } = await history.list(recordsPrefix(projectId), cursor)
    for (const key of page.keys) {
      const text = await history.get(key)
      if (text !== null) await take(key, text)
    }
    cursor = page.cursor
  } while (cursor !== null)
}

/** A material an earlier version of the history holds: its id and its file, to know which files
 *  go, and the record it stood in, to know which changes of the log are its. */
export interface HeldBefore {
  record: string | null
  material: MaterialItem
}

export async function materialsOfHistory(history: HistoryBucket, projectId: string): Promise<HeldBefore[]> {
  const held = new Map<string, HeldBefore>()
  await eachRecordsSnapshot(history, projectId, (_key, text) => {
    const { collections } = JSON.parse(text) as { collections: RecordsCollections }
    const keep = (record: string | null, { id, file }: Pick<MaterialItem, 'id' | 'file'>) =>
      held.set(JSON.stringify([record, id, file?.key]), { record, material: { id, title: '', body: '', sources: [], ...(file ? { file } : {}) } })
    for (const collection of MATERIALS) {
      for (const [id, properties] of Object.entries(collections[collection] ?? {})) keep(recordName(collection, id), properties as unknown as MaterialItem)
    }
    for (const version of Object.values(collections.versions ?? {})) for (const material of materialsOfVersion(version)) keep(null, material)
  })
  return [...held.values()]
}

/**
 * The first step, inside one transaction of the caller's: the changes to tell every studio, with
 * nothing of the materials left in the object's storage. `ofHistory` is `materialsOfHistory`.
 */
export function deleteFromStore(
  store: ProjectRoomStore,
  asked: readonly AskedToDelete[],
  ofHistory: readonly HeldBefore[],
  by: DeletedMaterial['by'],
  at: string,
): RecordOp[] {
  const collections = store.liveRecords()
  const live = materialsIn(collections)
  const kept = [...ofHistory.map(({ material }) => material), ...Object.values(collections.versions ?? {}).flatMap(materialsOfVersion)]
  const ops: RecordOp[] = []
  for (const one of asked) {
    const known = (one.files ?? []).map((key): MaterialItem => ({ id: one.id, title: '', body: '', sources: [], file: { name: '', type: '', size: 0, key } }))
    for (const deleted of deletionOf(one.id, live, [...kept, ...known])) {
      if (store.record(DELETED_MATERIALS_COLLECTION, deleted.id)) continue
      const properties = { ...deleted, at, ...(by ? { by } : {}) }
      store.putRecord(DELETED_MATERIALS_COLLECTION, deleted.id, JSON.stringify(properties))
      ops.push({ op: 'create', collection: DELETED_MATERIALS_COLLECTION, id: deleted.id, properties })
    }
  }
  const gone = deletedHere(store)!
  const left = collectionsWithout(collections, gone)
  for (const [collection, records] of Object.entries(collections)) {
    for (const [id, properties] of Object.entries(records)) {
      const next = left[collection]?.[id]
      if (next === properties) continue
      store.putRecord(collection, id, next ? JSON.stringify(next) : null)
      if (!next) ops.push({ op: 'delete', collection, id })
      else {
        const changed: Record<string, unknown> = {}
        for (const key of Object.keys(properties)) if (next[key] !== properties[key]) changed[key] = next[key] ?? null
        ops.push({ op: 'set', collection, id, properties: changed })
      }
    }
  }
  const wasOne = ({ id, file }: Pick<MaterialItem, 'id' | 'file'>) => gone.ids.has(id) || (file !== undefined && gone.files.has(file.key))
  const records = new Set(ofHistory.flatMap(({ record, material }) => (record !== null && wasOne(material) ? [record] : [])))
  for (const collection of MATERIALS) {
    for (const [id, properties] of Object.entries(collections[collection] ?? {})) if (wasOne(properties as unknown as MaterialItem)) records.add(recordName(collection, id))
  }
  forgetInLog(store, gone, records)
  store.setMeta(DELETING, at)
  return ops
}

/**
 * The change log keeps the record changes themselves: each that holds one is written again. A
 * change to a material's text names only the record it stands in, so `records`, those that were
 * such a material at any time, lose every change of theirs here; the log is read for who changed
 * what (`writeHistory`), never to make a record again.
 */
function forgetInLog(store: ProjectRoomStore, gone: GoneMaterials, records: Set<string>): void {
  const rewrite = (word: string) => {
    for (const seq of store.changesHolding(word)) {
      const body = JSON.parse(store.changeBody(seq)!) as RecordOp[] | { ops: RecordOp[] }
      const ops = Array.isArray(body) ? body : body.ops
      const next = ops.map((op): RecordOp => {
        if (op.op === 'delete') return op
        const name = recordName(op.collection, op.id)
        const properties = records.has(name) ? null : recordWithout(op.collection, op.properties, gone)
        if (properties === op.properties) return op
        if (properties) return { ...op, properties }
        records.add(name)
        return { op: 'delete', collection: op.collection, id: op.id }
      })
      if (next.some((op, index) => op !== ops[index])) store.setChangeBody(seq, JSON.stringify(Array.isArray(body) ? next : { ...body, ops: next }))
    }
  }
  for (const word of [...gone.ids, ...gone.files]) rewrite(word)
  for (const name of [...records]) rewrite((JSON.parse(name) as [string, string])[1])
}

/** The second step's first half: the records of every version, without what is gone. Answers how
 *  many bytes the history lost. */
export async function rewriteHistory(history: HistoryBucket, projectId: string, gone: GoneMaterials): Promise<number> {
  let freed = 0
  await eachRecordsSnapshot(history, projectId, async (key, text) => {
    const snapshot = JSON.parse(text) as { seq: number; at: string; schemaVersion?: number; collections: RecordsCollections }
    const collections = collectionsWithout(snapshot.collections, gone)
    if (collections === snapshot.collections) return
    const body = JSON.stringify({ ...snapshot, collections })
    await (history.rewrite ?? history.put).call(history, key, body, { at: snapshot.at, seq: String(snapshot.seq), schemaVersion: String(snapshot.schemaVersion ?? 1) })
    freed += storedBytes(text) - storedBytes(body)
  })
  return freed
}
