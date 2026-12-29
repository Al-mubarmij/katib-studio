import { describe, expect, it } from 'vitest'
import { ClientRecords, RecordsStore, newRecordId, nextRecordState, type RecordOp } from './records'

describe('RecordsStore', () => {
  it('create brings a record into being with its given properties', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'comments', id: 'c1', properties: { text: 'hi' } })
    expect(store.get('comments', 'c1')).toEqual({ text: 'hi' })
  })

  it('set changes a property of an existing record', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'comments', id: 'c1', properties: { text: 'hi' } })
    store.apply({ op: 'set', collection: 'comments', id: 'c1', properties: { text: 'bye' } })
    expect(store.get('comments', 'c1')).toEqual({ text: 'bye' })
  })

  it('set on a property leaves the record\'s other properties untouched', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1, b: 2 } })
    store.apply({ op: 'set', collection: 'c', id: '1', properties: { a: 9 } })
    expect(store.get('c', '1')).toEqual({ a: 9, b: 2 })
  })

  it('set on an unknown record changes nothing', () => {
    const store = new RecordsStore()
    store.apply({ op: 'set', collection: 'c', id: 'ghost', properties: { a: 1 } })
    expect(store.get('c', 'ghost')).toBeUndefined()
    expect(store.ids('c')).toEqual([])
  })

  it('delete removes a record', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: {} })
    store.apply({ op: 'delete', collection: 'c', id: '1' })
    expect(store.get('c', '1')).toBeUndefined()
  })

  it('set on a deleted record changes nothing', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } })
    store.apply({ op: 'delete', collection: 'c', id: '1' })
    store.apply({ op: 'set', collection: 'c', id: '1', properties: { a: 2 } })
    expect(store.get('c', '1')).toBeUndefined()
  })

  it('create on a deleted id never resurrects it — the delete stands', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } })
    store.apply({ op: 'delete', collection: 'c', id: '1' })
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 2 } })
    expect(store.get('c', '1')).toBeUndefined()
  })

  it('a repeated create for the same id is idempotent — replaying it lands the same way twice', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } })
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } })
    expect(store.get('c', '1')).toEqual({ a: 1 })
  })

  it('a repeated create for the same id merges in whatever new properties it carries', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } })
    store.apply({ op: 'create', collection: 'c', id: '1', properties: { b: 2 } })
    expect(store.get('c', '1')).toEqual({ a: 1, b: 2 })
  })

  it('snapshot and restore round-trip every collection and record', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'comments', id: 'c1', properties: { text: 'x' } })
    store.apply({ op: 'create', collection: 'keywords', id: 'k1', properties: { value: 'y' } })
    const snapshot = store.snapshot()

    const other = new RecordsStore()
    other.restore(snapshot)
    expect(other.get('comments', 'c1')).toEqual({ text: 'x' })
    expect(other.get('keywords', 'k1')).toEqual({ value: 'y' })
  })

  it('restore drops tombstones — a create for a since-deleted id is possible again after a fresh snapshot', () => {
    const store = new RecordsStore()
    store.apply({ op: 'create', collection: 'c', id: '1', properties: {} })
    store.apply({ op: 'delete', collection: 'c', id: '1' })
    const fresh = new RecordsStore()
    fresh.restore(store.snapshot())
    fresh.apply({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } })
    expect(fresh.get('c', '1')).toEqual({ a: 1 })
  })
})

describe('newRecordId', () => {
  it('embeds the given peer id, so two peers never mint the same id', () => {
    const id = newRecordId('peer-abc')
    expect(id.startsWith('peer-abc:')).toBe(true)
  })

  it('never repeats for the same peer across many calls', () => {
    const ids = new Set<string>()
    for (let i = 0; i < 500; i += 1) ids.add(newRecordId('peer-1'))
    expect(ids.size).toBe(500)
  })
})

describe('ClientRecords', () => {
  it('shows my own local create at once, before anything is confirmed', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', '1', { text: 'draft' })
    expect(client.view('c', '1')).toEqual({ text: 'draft' })
  })

  it('confirming my own create clears the pending overlay and lands it in the store', () => {
    const client = new ClientRecords('me')
    const op = client.applyLocalCreate('c', '1', { text: 'draft' })
    client.applyConfirmed(op, 'me')
    expect(client.store.get('c', '1')).toEqual({ text: 'draft' })
    expect(client.view('c', '1')).toEqual({ text: 'draft' })
  })

  it('an incoming change to a property I have an unconfirmed change for is thrown away, so the screen does not flicker back', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', '1', { text: 'mine' })
    // Someone else's change to the SAME property arrives before my own is confirmed.
    client.applyConfirmed({ op: 'set', collection: 'c', id: '1', properties: { text: 'theirs' } }, 'someone-else')
    expect(client.view('c', '1')).toEqual({ text: 'mine' })
  })

  it('an incoming change to a DIFFERENT property of the same record applies normally while mine is still pending', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', '1', { text: 'mine', color: 'red' })
    // My own create confirms first, so `color`/`text` land, then I make a further pending
    // edit to `text` only.
    client.applyConfirmed({ op: 'create', collection: 'c', id: '1', properties: { text: 'mine', color: 'red' } }, 'me')
    client.applyLocalSet('c', '1', { text: 'still-mine' })
    client.applyConfirmed({ op: 'set', collection: 'c', id: '1', properties: { color: 'blue' } }, 'someone-else')
    expect(client.view('c', '1')).toEqual({ text: 'still-mine', color: 'blue' })
  })

  it('a set racing a delete: my pending delete beats an incoming set for the same record', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', '1', { text: 'x' })
    client.applyConfirmed({ op: 'create', collection: 'c', id: '1', properties: { text: 'x' } }, 'me')
    client.applyLocalDelete('c', '1')
    client.applyConfirmed({ op: 'set', collection: 'c', id: '1', properties: { text: 'y' } }, 'someone-else')
    expect(client.view('c', '1')).toBeUndefined()
  })

  it('a set on a record that does not exist here either changes nothing', () => {
    const client = new ClientRecords('me')
    client.applyConfirmed({ op: 'set', collection: 'c', id: 'ghost', properties: { a: 1 } }, 'someone-else')
    expect(client.view('c', 'ghost')).toBeUndefined()
  })

  it('pendingOps lists exactly my own not-yet-confirmed work, replayable after a reconnect', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', '1', { text: 'x' })
    const ops = client.pendingOps()
    expect(ops).toHaveLength(1)
    expect(ops[0]).toMatchObject({ op: 'create', collection: 'c', id: '1', properties: { text: 'x' } })
  })

  it('restore replaces the confirmed store but leaves my own pending work exactly as it was, for the caller to replay', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', 'local-1', { text: 'mine, unconfirmed' })
    client.restore({ collections: { c: { 'other-1': { text: 'from the fresh snapshot' } } } })
    expect(client.store.get('c', 'other-1')).toEqual({ text: 'from the fresh snapshot' })
    // My own pending create survived the restore and is still visible optimistically.
    expect(client.view('c', 'local-1')).toEqual({ text: 'mine, unconfirmed' })
    const ops = client.pendingOps()
    expect(ops.some((op: RecordOp) => op.op === 'create' && op.id === 'local-1')).toBe(true)
  })
})

// ---------------------------------------------------------------------------
// S-3: what the server authority needed (see `records.ts`'s header)
// ---------------------------------------------------------------------------

describe('nextRecordState — the one rule, as the server applies it row by row', () => {
  it('agrees with RecordsStore on every kind of change', () => {
    const ops: RecordOp[] = [
      { op: 'set', collection: 'c', id: '1', properties: { a: 0 } },
      { op: 'create', collection: 'c', id: '1', properties: { a: 1 } },
      { op: 'set', collection: 'c', id: '1', properties: { b: 2 } },
      { op: 'create', collection: 'c', id: '1', properties: { c: 3 } },
      { op: 'delete', collection: 'c', id: '1' },
      { op: 'create', collection: 'c', id: '1', properties: { a: 9 } },
      { op: 'set', collection: 'c', id: '1', properties: { a: 9 } },
    ]
    const store = new RecordsStore()
    let state: ReturnType<typeof nextRecordState>
    for (const op of ops) {
      store.apply(op)
      state = nextRecordState(state, op)
      expect(state?.deleted ? undefined : state?.properties).toEqual(store.get('c', '1'))
    }
  })

  it('answers the same object when a change changes nothing, so nothing is written', () => {
    const deleted = nextRecordState(undefined, { op: 'delete', collection: 'c', id: '1' })
    expect(nextRecordState(deleted, { op: 'create', collection: 'c', id: '1', properties: { a: 1 } })).toBe(deleted)
    expect(nextRecordState(undefined, { op: 'set', collection: 'c', id: '1', properties: { a: 1 } })).toBeUndefined()
  })
})

describe('ClientRecords — numbered changes', () => {
  it('does not flicker back when my first change to a property is confirmed while my second is still out', () => {
    const client = new ClientRecords('me')
    const first = client.applyLocalCreate('c', '1', { text: 'a' }, 1)
    client.applyLocalSet('c', '1', { text: 'ab' }, 2)
    client.applyConfirmed(first, 'me', 1)
    expect(client.view('c', '1')).toEqual({ text: 'ab' })
    client.applyConfirmed({ op: 'set', collection: 'c', id: '1', properties: { text: 'ab' } }, 'me', 2)
    expect(client.view('c', '1')).toEqual({ text: 'ab' })
    expect(client.pendingOps()).toEqual([])
  })

  it('keeps the store exactly the server\'s: someone else\'s delete lands even while I have a change pending', () => {
    const client = new ClientRecords('me')
    client.applyConfirmed({ op: 'create', collection: 'c', id: '1', properties: { text: 'x' } }, 'them', 1)
    client.applyLocalSet('c', '1', { text: 'mine' }, 1)
    // The server took their delete first, then my set, which changed nothing there.
    client.applyConfirmed({ op: 'delete', collection: 'c', id: '1' }, 'them', 2)
    client.applyConfirmed({ op: 'set', collection: 'c', id: '1', properties: { text: 'mine' } }, 'me', 1)
    const server = new RecordsStore()
    server.apply({ op: 'create', collection: 'c', id: '1', properties: { text: 'x' } })
    server.apply({ op: 'delete', collection: 'c', id: '1' })
    server.apply({ op: 'set', collection: 'c', id: '1', properties: { text: 'mine' } })
    expect(client.store.snapshot()).toEqual(server.snapshot())
    expect(client.view('c', '1')).toBeUndefined()
  })

  it('takes back a refused change, and only that one', () => {
    const client = new ClientRecords('me')
    client.applyConfirmed({ op: 'create', collection: 'c', id: '1', properties: { a: 1, b: 1 } }, 'them', 1)
    client.applyLocalSet('c', '1', { a: 2 }, 1)
    client.applyLocalSet('c', '1', { b: 2 }, 2)
    client.applyLocalCreate('c', '2', { a: 1 }, 1)
    client.discard(1)
    expect(client.view('c', '1')).toEqual({ a: 1, b: 2 })
    expect(client.view('c', '2')).toBeUndefined()
    expect(client.viewIds('c')).toEqual(['1'])
  })

  it('takes back a refused change of some records and leaves the rest of it waiting', () => {
    const client = new ClientRecords('me')
    client.applyConfirmed({ op: 'create', collection: 'c', id: '1', properties: { a: 1 } }, 'them', 1)
    client.applyConfirmed({ op: 'create', collection: 'c', id: '3', properties: { a: 1 } }, 'them', 1)
    client.applyLocalSet('c', '1', { a: 2 }, 1)
    client.applyLocalCreate('c', '2', { a: 2 }, 1)
    client.applyLocalDelete('c', '3', 1)
    client.discard(1, [{ collection: 'c', id: '2' }, { collection: 'c', id: '3' }])
    expect([client.view('c', '1'), client.view('c', '2'), client.view('c', '3')]).toEqual([{ a: 2 }, undefined, { a: 1 }])
  })

  it('settles everything numbered up to a ref at once, for a fresh snapshot that already holds it', () => {
    const client = new ClientRecords('me')
    client.applyLocalCreate('c', '1', { a: 1 }, 1)
    client.applyLocalSet('c', '1', { a: 2 }, 2)
    client.applyLocalDelete('c', '9', 1)
    client.restore({ collections: { c: { '1': { a: 1 } } } })
    client.confirmThrough(1)
    expect(client.pendingOps()).toEqual([{ op: 'set', collection: 'c', id: '1', properties: { a: 2 } }])
    expect(client.view('c', '1')).toEqual({ a: 2 })
  })

  it('does not show my own set on a record nobody created', () => {
    const client = new ClientRecords('me')
    client.applyLocalSet('c', 'ghost', { a: 1 }, 1)
    expect(client.view('c', 'ghost')).toBeUndefined()
    expect(client.viewIds('c')).toEqual([])
  })
})
