/**
 * The copy of what R2 holds (G-4; ADR 0240 §3): both buckets written, the copy read when the first
 * has lost a key or cannot be reached, a deleted key's copy kept 30 days and then deleted by the
 * daily purge, and a failed copy write that never fails the write. Over the real `copy_deletion`
 * queries on `node:sqlite` with every migration applied (`testSupport/sqliteD1.ts`).
 */

import { afterEach, describe, expect, it, vi } from 'vitest'
import { COPY_KEPT_MS, D1CopyDeletions, bringBackFromCopy, filesWithCopy, historyWithCopy, purgeDueCopies } from './backupCopy'
import { FakeBucket, FakeFileBucket } from './testSupport/projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'
import { loggedText } from './testSupport/loggedText'

const Sqlite = await loadDatabaseSync()

const DAY = 24 * 60 * 60 * 1000
const START = 1_790_000_000_000

function setup() {
  const db = migratedSqlite(Sqlite!)
  const deletions = new D1CopyDeletions(d1OverSqlite(db))
  const clock = { now: START }
  const history = { first: new FakeBucket(), copy: new FakeBucket() }
  const files = { first: new FakeFileBucket(), copy: new FakeFileBucket() }
  const nowMs = () => clock.now
  return {
    db,
    deletions,
    clock,
    history,
    files,
    historyBucket: historyWithCopy(history.first, history.copy, deletions, nowMs),
    fileBucket: filesWithCopy(files.first, files.copy, deletions, nowMs),
    purge: () => purgeDueCopies({ deletions, copies: { history: history.copy, files: files.copy }, nowMs }),
    rows: () => db.prepare('SELECT bucket, key, deleted_at FROM copy_deletion ORDER BY bucket, key').all() as { bucket: string; key: string; deleted_at: number }[],
  }
}

const bytes = (text: string) => new TextEncoder().encode(text).buffer as ArrayBuffer

afterEach(() => {
  vi.restoreAllMocks()
})

describe.skipIf(!Sqlite)('the copy of the history snapshots and the files', () => {
  it('writes every snapshot and every file to both buckets', async () => {
    const t = setup()
    await t.historyBucket.put('p1/documents/d1/000000000001.json', '{"doc":1}', { at: 'x' })
    await t.fileBucket.put('p1/m1', bytes('pdf'), 'application/pdf')
    expect(t.history.first.objects.get('p1/documents/d1/000000000001.json')?.body).toBe('{"doc":1}')
    expect(t.history.copy.objects.get('p1/documents/d1/000000000001.json')).toEqual({ body: '{"doc":1}', customMetadata: { at: 'x' } })
    expect(t.files.copy.objects.get('p1/m1')?.contentType).toBe('application/pdf')
  })

  it('keeps the write when only the copy fails, with one line in the log and no words in it', async () => {
    const t = setup()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    t.history.copy.failing = true
    t.files.copy.failing = true
    await t.historyBucket.put('p1/records/000000000001.json', '{"secret words":1}', {})
    await t.fileBucket.put('p1/m1', bytes('pdf'), 'application/pdf')
    expect(t.history.first.objects.has('p1/records/000000000001.json')).toBe(true)
    expect(t.files.first.objects.has('p1/m1')).toBe(true)
    expect(error.mock.calls.map(([line]) => (line as { failure: string }).failure)).toEqual(['history-copy', 'files-copy'])
    expect(loggedText(error.mock.calls)).not.toContain('secret words')
  })

  it('fails the write when the first bucket fails, as before', async () => {
    const t = setup()
    t.history.first.failing = true
    await expect(t.historyBucket.put('p1/records/000000000001.json', '{}', {})).rejects.toThrow('R2 is down')
  })

  it('reads a key the first bucket lost from the copy, and writes it back', async () => {
    const t = setup()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await t.historyBucket.put('p1/documents/d1/000000000002.json', '{"doc":2}', {})
    await t.fileBucket.put('p1/m1', bytes('pdf'), 'application/pdf')
    t.history.first.objects.clear()
    t.files.first.objects.clear()
    expect(await t.historyBucket.get('p1/documents/d1/000000000002.json')).toBe('{"doc":2}')
    expect(t.history.first.objects.get('p1/documents/d1/000000000002.json')?.customMetadata).toEqual({ fromCopy: new Date(START).toISOString() })
    expect((await t.fileBucket.get('p1/m1'))?.contentType).toBe('application/pdf')
    expect(t.files.first.objects.get('p1/m1')?.contentType).toBe('application/pdf')
    // A key neither holds is still `null`.
    expect(await t.historyBucket.get('p1/documents/d1/000000000009.json')).toBeNull()
  })

  it('reads from the copy while the first bucket cannot be reached, and throws when neither can', async () => {
    const t = setup()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await t.historyBucket.put('p1/records/000000000003.json', '{"r":3}', {})
    t.history.first.failing = true
    expect(await t.historyBucket.get('p1/records/000000000003.json')).toBe('{"r":3}')
    t.history.copy.failing = true
    await expect(t.historyBucket.get('p1/records/000000000003.json')).rejects.toThrow('R2 is down')
  })

  it('deletes from the first bucket at once, keeps the copy, and deletes the copy at 30 days, not at 29', async () => {
    const t = setup()
    const key = 'p1/documents/d1/000000000004.json'
    await t.historyBucket.put(key, '{}', {})
    await t.fileBucket.put('p1/m1', bytes('pdf'), 'application/pdf')
    await t.historyBucket.delete([key])
    await t.fileBucket.delete(['p1/m1'])
    expect(t.history.first.objects.has(key)).toBe(false)
    expect(t.files.first.objects.has('p1/m1')).toBe(false)
    expect(t.rows()).toEqual([
      { bucket: 'files', key: 'p1/m1', deleted_at: START },
      { bucket: 'history', key, deleted_at: START },
    ])

    t.clock.now = START + 29 * DAY
    expect(await t.purge()).toBe(0)
    expect(t.history.copy.objects.has(key)).toBe(true)
    expect(t.files.copy.objects.has('p1/m1')).toBe(true)

    t.clock.now = START + COPY_KEPT_MS
    expect(await t.purge()).toBe(2)
    expect(t.history.copy.objects.has(key)).toBe(false)
    expect(t.files.copy.objects.has('p1/m1')).toBe(false)
    expect(t.rows()).toEqual([])
  })

  it('keeps a deleted key in the first bucket when it cannot be written down, so the copy never outlives the 30 days', async () => {
    const t = setup()
    await t.historyBucket.put('p1/records/000000000005.json', '{}', {})
    t.db.exec('DROP TABLE copy_deletion')
    await expect(t.historyBucket.delete(['p1/records/000000000005.json'])).rejects.toThrow()
    expect(t.history.first.objects.has('p1/records/000000000005.json')).toBe(true)
  })

  it('keeps the rows of a page the copy could not delete, for the next day', async () => {
    const t = setup()
    await t.historyBucket.put('p1/records/000000000006.json', '{}', {})
    await t.historyBucket.delete(['p1/records/000000000006.json'])
    t.clock.now = START + COPY_KEPT_MS
    t.history.copy.failing = true
    await expect(t.purge()).rejects.toThrow('R2 is down')
    expect(t.rows()).toHaveLength(1)
    t.history.copy.failing = false
    expect(await t.purge()).toBe(1)
  })

  it('moves a key deleted again to the later time', async () => {
    const t = setup()
    await t.historyBucket.delete(['p1/records/000000000007.json'])
    t.clock.now = START + 10 * DAY
    await t.historyBucket.delete(['p1/records/000000000007.json'])
    expect(t.rows()).toEqual([{ bucket: 'history', key: 'p1/records/000000000007.json', deleted_at: START + 10 * DAY }])
  })

  it('takes a project purge of more than a page down to the copy, a page at a time', async () => {
    const t = setup()
    const keys = Array.from({ length: 2_345 }, (_, index) => `p1/documents/d1/${String(index).padStart(12, '0')}.json`)
    for (const key of keys) await t.historyBucket.put(key, '{}', {})
    await t.historyBucket.delete(keys)
    expect(t.rows()).toHaveLength(keys.length)
    t.clock.now = START + COPY_KEPT_MS
    expect(await t.purge()).toBe(keys.length)
    expect(t.history.copy.objects.size).toBe(0)
  })

  it('brings back what a restored project names, takes its rows away, and leaves the rest to go', async () => {
    const t = setup()
    const named = 'p1/documents/d1/000000000010.json'
    const merged = 'p1/documents/d1/000000000003.json'
    for (const key of [named, merged]) await t.historyBucket.put(key, `{"${key}":1}`, {})
    await t.fileBucket.put('p1/m1', bytes('pdf'), 'application/pdf')
    await t.fileBucket.put('p2/m1', bytes('other'), 'text/plain')
    // The project deleted forever: everything under its id leaves the first buckets.
    await t.historyBucket.delete([named, merged])
    await t.fileBucket.delete(['p1/m1'])

    const brought = await bringBackFromCopy({
      projectId: 'p1',
      historyKeys: [named, 'p1/records/000000000001.json'],
      history: t.history,
      files: t.files,
      deletions: t.deletions,
      nowMs: () => t.clock.now,
    })
    expect(brought).toEqual({ history: 2, files: 1, fromCopy: 2 })
    expect(t.history.first.objects.get(named)?.body).toBe(`{"${named}":1}`)
    expect(t.history.first.objects.has(merged)).toBe(false)
    expect(t.files.first.objects.get('p1/m1')?.contentType).toBe('application/pdf')
    expect(t.rows()).toEqual([{ bucket: 'history', key: merged, deleted_at: START }])

    // Run again, it does nothing twice.
    expect(await bringBackFromCopy({ projectId: 'p1', historyKeys: [named], history: t.history, files: t.files, deletions: t.deletions, nowMs: () => t.clock.now })).toEqual({ history: 1, files: 1, fromCopy: 0 })

    t.clock.now = START + COPY_KEPT_MS
    expect(await t.purge()).toBe(1)
    expect(t.history.copy.objects.has(named)).toBe(true)
    expect(t.history.copy.objects.has(merged)).toBe(false)
  })
})
