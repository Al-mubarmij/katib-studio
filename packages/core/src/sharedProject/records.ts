/**
 * Everything in a shared project that is not a manuscript, as records by id, kept in step
 * the way Figma keeps a design (`docs/studio/research/live-records-by-id.md`): a two-level
 * map, collection name to record id to a flat map of properties. The server orders every
 * change; the last value it received wins, per property. This engine never names a
 * collection or a property itself; `collections.ts` holds the names.
 *
 * Written for T1-9 (ADR 0235 §4) and taken from the branch `salvage/t1-9-engine-2026-09-23`
 * by S-3 (ADR 0236 §3; grounding part C §6 found `RecordsStore` and `ClientRecords` fit a
 * server authority as they are). What S-3 changed, and only this:
 *
 *  - The rule for one change is the pure function `nextRecordState`, so the project server
 *    applies exactly the rule `RecordsStore` applies, one stored row at a time, without
 *    holding the whole project in memory.
 *  - `ClientRecords` remembers WHICH of its own changes wrote each pending property (the
 *    change's `ref`, the number the client gave the frame it sent). Before, a confirmation
 *    cleared a property even when a later change of mine to the same property was still on
 *    its way, so the screen flickered back to the older value until that one came back.
 *  - The confirmed store takes every confirmed op, someone else's included, and the client's
 *    own pending values are only laid over it for display. Before, someone else's change to
 *    a property I had pending was dropped from the store, and someone else's delete was
 *    ignored while I had a change pending on that record; when my change then came back
 *    confirmed, my store kept a record the server had deleted. Now the store is always
 *    exactly the server's, in the server's order.
 *  - A pending `set` on a record nobody created no longer shows as a record (the store's own
 *    rule, "writing a property to an unknown id does not bring an object into being", now
 *    holds for what the client shows too), and a refused change can be taken back
 *    (`discard`), since the server now refuses a change the sender's role does not allow.
 *
 * THREE CHANGES, and every one is safe to apply more than once (idempotent):
 *
 *  - SET on an id this store has never created, or has since deleted, changes nothing —
 *    the source's own rule, stated outright: "writing a property to an unknown id does not
 *    bring an object into being."
 *  - CREATE always ensures the record exists and merges in the given properties, so
 *    replaying a client's own create lands the same way twice, harmlessly.
 *  - DELETE is a tombstone: once an id is deleted here, a later CREATE for that very id is
 *    refused. The store never resurrects an id on its own say-so.
 */

export type RecordProperties = Readonly<Record<string, unknown>>

export interface CreateRecordOp {
  readonly op: 'create'
  readonly collection: string
  readonly id: string
  readonly properties: RecordProperties
}

export interface SetRecordOp {
  readonly op: 'set'
  readonly collection: string
  readonly id: string
  readonly properties: RecordProperties
}

export interface DeleteRecordOp {
  readonly op: 'delete'
  readonly collection: string
  readonly id: string
}

export type RecordOp = CreateRecordOp | SetRecordOp | DeleteRecordOp

export interface RecordsSnapshot {
  readonly collections: Readonly<Record<string, Readonly<Record<string, RecordProperties>>>>
}

/** One record as a store holds it: live with its properties, or deleted for good. */
export type RecordState =
  | { readonly deleted: false; readonly properties: RecordProperties }
  | { readonly deleted: true }

/**
 * The one rule, as a pure function: what a record becomes when `op` is applied to it.
 * `current` is `undefined` for an id never seen. Answers `current` itself (the same
 * object) when the change changes nothing, so a caller can tell there is nothing to write.
 */
export function nextRecordState(current: RecordState | undefined, op: RecordOp): RecordState | undefined {
  if (op.op === 'delete') return current?.deleted ? current : { deleted: true }
  if (op.op === 'set') {
    if (!current || current.deleted) return current // unknown or deleted: changes nothing
    return { deleted: false, properties: { ...current.properties, ...op.properties } }
  }
  // create
  if (current?.deleted) return current
  return { deleted: false, properties: { ...(current?.properties ?? {}), ...op.properties } }
}

function recordKey(collection: string, id: string): string {
  return JSON.stringify([collection, id])
}

function parseRecordKey(key: string): [string, string] {
  return JSON.parse(key) as [string, string]
}

/** A fresh id with `peer` inside it, so two clients minting an id at the same moment never
 *  clash — no server hands ids out (§3; the source's own rule). Not a UUID: the peer id is
 *  part of the value on purpose, the same way `crypto.randomUUID()` is deliberately NOT used
 *  for this in the source's own model. */
export function newRecordId(peer: string): string {
  const bytes = crypto.getRandomValues(new Uint32Array(2))
  return `${peer}:${bytes[0]!.toString(36)}${bytes[1]!.toString(36)}`
}

export class RecordsStore {
  private readonly collections = new Map<string, Map<string, Record<string, unknown>>>()
  private readonly tombstones = new Set<string>()

  private ensureCollection(collection: string): Map<string, Record<string, unknown>> {
    let map = this.collections.get(collection)
    if (!map) {
      map = new Map()
      this.collections.set(collection, map)
    }
    return map
  }

  get(collection: string, id: string): RecordProperties | undefined {
    return this.collections.get(collection)?.get(id)
  }

  /** Every record id currently live in a collection — never one this store has tombstoned. */
  ids(collection: string): string[] {
    return [...(this.collections.get(collection)?.keys() ?? [])]
  }

  private stateOf(collection: string, id: string): RecordState | undefined {
    if (this.tombstones.has(recordKey(collection, id))) return { deleted: true }
    const properties = this.collections.get(collection)?.get(id)
    return properties ? { deleted: false, properties } : undefined
  }

  apply(op: RecordOp): void {
    const current = this.stateOf(op.collection, op.id)
    const next = nextRecordState(current, op)
    if (next === current || !next) return
    if (next.deleted) {
      this.collections.get(op.collection)?.delete(op.id)
      this.tombstones.add(recordKey(op.collection, op.id))
      return
    }
    this.ensureCollection(op.collection).set(op.id, { ...next.properties })
  }

  snapshot(): RecordsSnapshot {
    const collections: Record<string, Record<string, RecordProperties>> = {}
    for (const [name, records] of this.collections) {
      const out: Record<string, RecordProperties> = {}
      for (const [id, properties] of records) out[id] = { ...properties }
      collections[name] = out
    }
    return { collections }
  }

  /** Replaces everything with a freshly-arrived snapshot. Tombstones are dropped along with
   *  it — a fresh snapshot from the authority is the new ground truth, and the only thing
   *  ever replayed on top of it is a client's own still-pending work (`ClientRecords`), which
   *  can only be a create/set/delete it originated itself, not a stale tombstone check. */
  restore(snapshot: RecordsSnapshot): void {
    this.collections.clear()
    this.tombstones.clear()
    for (const [name, records] of Object.entries(snapshot.collections)) {
      const map = this.ensureCollection(name)
      for (const [id, properties] of Object.entries(records)) map.set(id, { ...properties })
    }
  }
}

/** One pending record: the properties I have written and not yet seen confirmed, each with
 *  the `ref` of the change that wrote it, and the `ref` of my own create, if I created it. */
interface PendingRecord {
  readonly properties: Map<string, { value: unknown; ref: number }>
  create: number | null
}

/**
 * One client's own view of the records: a confirmed `RecordsStore` plus this client's own
 * not-yet-confirmed work, layered on top so it shows AT ONCE — Figma's own rule, restated
 * precisely: "until [confirmed], the client throws away incoming changes to the same
 * property, so the screen does not flicker back." Pending is tracked per PROPERTY, not per
 * record: two different properties of the same record can be pending and confirmed at the
 * same time, independently, exactly as the source describes conflicts being resolved at
 * the property level, not the object level.
 *
 * Each local change carries a `ref`, the number of the frame it goes out in (the client
 * counts them). A confirmation of mine with ref R clears only what a change numbered R or
 * earlier wrote; a later change of mine to the same property stays on screen until its own
 * confirmation comes. A caller that does not number its changes (the salvaged tests) gets
 * the old behaviour: ref 0 locally, and a confirmation clears everything it carries.
 */
export class ClientRecords {
  readonly store = new RecordsStore()
  private readonly pending = new Map<string, PendingRecord>()
  /** `recordKey` to the ref of my own delete, still waiting to be confirmed. */
  private readonly pendingDeletes = new Map<string, number>()

  constructor(private readonly peer: string) {}

  /** My own local create. Applied at once; returns the op to send. */
  applyLocalCreate(collection: string, id: string, properties: RecordProperties, ref = 0): RecordOp {
    const key = recordKey(collection, id)
    this.pendingDeletes.delete(key)
    this.mergePending(key, properties, ref).create = ref
    return { op: 'create', collection, id, properties }
  }

  /** My own local set. Applied at once; returns the op to send. */
  applyLocalSet(collection: string, id: string, properties: RecordProperties, ref = 0): RecordOp {
    this.mergePending(recordKey(collection, id), properties, ref)
    return { op: 'set', collection, id, properties }
  }

  /** My own local delete. Applied at once; returns the op to send. */
  applyLocalDelete(collection: string, id: string, ref = 0): RecordOp {
    const key = recordKey(collection, id)
    this.pending.delete(key)
    this.pendingDeletes.set(key, ref)
    return { op: 'delete', collection, id }
  }

  /** Applies one of my own ops locally, whatever its kind. */
  applyLocal(op: RecordOp, ref = 0): RecordOp {
    if (op.op === 'create') return this.applyLocalCreate(op.collection, op.id, op.properties, ref)
    if (op.op === 'set') return this.applyLocalSet(op.collection, op.id, op.properties, ref)
    return this.applyLocalDelete(op.collection, op.id, ref)
  }

  private mergePending(key: string, properties: RecordProperties, ref: number): PendingRecord {
    let record = this.pending.get(key)
    if (!record) {
      record = { properties: new Map(), create: null }
      this.pending.set(key, record)
    }
    for (const [prop, value] of Object.entries(properties)) record.properties.set(prop, { value, ref })
    return record
  }

  /**
   * A confirmed op arrives from the authority — `origin` is who first submitted it, `ref`
   * the number of that submitter's frame. The confirmed store takes every one, mine or not,
   * in the order the server sent them, so it always holds exactly what the server holds.
   * When it is my own (`origin === this.peer`), the authority has now decided it: clear what
   * my changes numbered `ref` or earlier left pending (a later change of mine stays). When it
   * is someone else's, a property I still have my own unconfirmed change for keeps showing
   * mine (`view`), so the screen does not flicker back; the store underneath has theirs,
   * which is right, since the server took theirs first and will take mine after it.
   */
  applyConfirmed(op: RecordOp, origin: string, ref = Number.POSITIVE_INFINITY): void {
    if (origin === this.peer) {
      const key = recordKey(op.collection, op.id)
      if (op.op === 'delete') {
        const deleteRef = this.pendingDeletes.get(key)
        if (deleteRef !== undefined && deleteRef <= ref) this.pendingDeletes.delete(key)
      } else {
        this.clearPendingThrough(key, ref, Object.keys(op.properties))
      }
    }
    this.store.apply(op)
  }

  private clearPendingThrough(key: string, ref: number, props?: readonly string[]): void {
    const record = this.pending.get(key)
    if (!record) return
    for (const [prop, entry] of record.properties) {
      if (props && !props.includes(prop)) continue
      if (entry.ref <= ref) record.properties.delete(prop)
    }
    if (record.create !== null && record.create <= ref) record.create = null
    if (record.properties.size === 0 && record.create === null) this.pending.delete(key)
  }

  /**
   * Everything my changes numbered `ref` or earlier left pending is now settled — the
   * server said so (a fresh project snapshot counts every change it had accepted from me
   * up to `ref`, and the snapshot already holds their effect).
   */
  confirmThrough(ref: number): void {
    for (const key of [...this.pending.keys()]) this.clearPendingThrough(key, ref)
    for (const [key, deleteRef] of [...this.pendingDeletes]) if (deleteRef <= ref) this.pendingDeletes.delete(key)
  }

  /** The server refused my change numbered `ref`: take back what it alone still shows. `of`: only of
   *  these records. */
  discard(ref: number, of?: readonly { collection: string; id: string }[]): void {
    const keys = of && new Set(of.map(({ collection, id }) => recordKey(collection, id)))
    for (const [key, record] of [...this.pending]) {
      if (keys && !keys.has(key)) continue
      for (const [prop, entry] of record.properties) if (entry.ref === ref) record.properties.delete(prop)
      if (record.create === ref) record.create = null
      if (record.properties.size === 0 && record.create === null) this.pending.delete(key)
    }
    for (const [key, deleteRef] of [...this.pendingDeletes]) if (deleteRef === ref && (!keys || keys.has(key))) this.pendingDeletes.delete(key)
  }

  /** What to show right now: the confirmed store, my own pending values layered on top, or
   *  `undefined` while my own delete is still unconfirmed. */
  view(collection: string, id: string): RecordProperties | undefined {
    const key = recordKey(collection, id)
    if (this.pendingDeletes.has(key)) return undefined
    const base = this.store.get(collection, id)
    const pending = this.pending.get(key)
    if (!pending) return base
    // My own set on a record nobody created (or someone deleted) shows nothing, as the
    // store itself would answer.
    if (!base && pending.create === null) return undefined
    const out: Record<string, unknown> = { ...(base ?? {}) }
    for (const [prop, entry] of pending.properties) out[prop] = entry.value
    return out
  }

  /** Every id shown in a collection right now: the store's, my own pending creates, less my
   *  own pending deletes. */
  viewIds(collection: string): string[] {
    const ids = new Set(this.store.ids(collection))
    for (const [key, record] of this.pending) {
      const [name, id] = parseRecordKey(key)
      if (name === collection && record.create !== null) ids.add(id)
    }
    for (const key of this.pendingDeletes.keys()) {
      const [name, id] = parseRecordKey(key)
      if (name === collection) ids.delete(id)
    }
    return [...ids]
  }

  /** Replaces the confirmed store with a freshly-arrived snapshot. My own pending work is
   *  left exactly as it was — the client re-sends it after a reconnect. */
  restore(snapshot: RecordsSnapshot): void {
    this.store.restore(snapshot)
  }

  /** My own not-yet-confirmed ops, in the order they'd need replaying. */
  pendingOps(): RecordOp[] {
    const ops: RecordOp[] = []
    for (const key of this.pendingDeletes.keys()) {
      const [collection, id] = parseRecordKey(key)
      ops.push({ op: 'delete', collection, id })
    }
    for (const [key, record] of this.pending) {
      const [collection, id] = parseRecordKey(key)
      const properties: Record<string, unknown> = {}
      for (const [prop, entry] of record.properties) properties[prop] = entry.value
      const op = record.create !== null && !this.store.get(collection, id) ? 'create' : 'set'
      ops.push({ op, collection, id, properties })
    }
    return ops
  }
}
