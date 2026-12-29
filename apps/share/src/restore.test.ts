/**
 * The restore, tried (G-4; ADR 0240 §3): a project typed in, deleted forever, and restored by the
 * owner's route into a fresh database, then read back whole: its writing, every version of its
 * history and its material's file. And a live project restored to an earlier time and put back
 * with the bookmark the answer gave.
 *
 * The real `ProjectRoomCore` over the real queries on `node:sqlite` (`testSupport/projectRoomFakes.ts`),
 * the real copy (`backupCopy.ts`) over the real `copy_deletion` queries, and the real route and
 * the object's side of it (`restoreRoutes.ts`). Only the platform's recovery is a stand-in, since
 * "The PITR API is not supported in local development": `FakeRecovery` keeps the object's
 * database as it was at each moment the test marks, and its next session starts from a fresh
 * database holding the one asked for, as `onNextSessionRestoreBookmark` and `ctx.abort()` do. The
 * real one is tried on the live server from the runbook.
 */

import { describe, expect, it, vi } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import { canvasSchema } from '@katib/core/canvasSchema'
import { HISTORY_QUIET_MS } from '@katib/core/sharedProject'
import { readProjectSeed, type ProjectSeed } from './projectRoom'
import { D1CopyDeletions, filesWithCopy, historyWithCopy, type CopyDeletions } from './backupCopy'
import { bringBackProject, handleRestoreRequest, handleRoomRestoreRequest, type PointInTimeStorage } from './restoreRoutes'
import { FakeBucket, FakeFileBucket, Harness, makeDoc, sectionText, type, type Pipe } from './testSupport/projectRoomFakes'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'
import { databaseFrom, imageOf, type SqliteImage } from './testSupport/sqliteCopy'
import type { ProjectSql, SqlValue } from './projectRoomStore'

const Sqlite = await loadDatabaseSync()

const PROJECT = '6f1d2c3b-4a59-4e6f-8a7b-9c0d1e2f3a4b'
const ADMIN_KEY = 'admin-key-for-tests-91c4'

function seed(): ProjectSeed {
  const reading = readProjectSeed({
    name: 'Restore rehearsal',
    documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }],
    collections: {
      project: { [PROJECT]: { title: 'Restore rehearsal' } },
      projectDocuments: { d1: { order: 'a0' } },
      document: { d1: { formatId: 'format.video', status: 'draft' } },
    },
  })
  if (!reading.ok) throw new Error('the seed should read')
  return reading.seed
}

function projectSql(db: DatabaseSync): ProjectSql {
  return {
    exec: <T>(query: string, ...bindings: SqlValue[]) => db.prepare(query).all(...bindings) as T[],
    transaction<T>(fn: () => T): T {
      db.exec('BEGIN')
      try {
        const result = fn()
        db.exec('COMMIT')
        return result
      } catch (error) {
        db.exec('ROLLBACK')
        throw error
      }
    },
  }
}

/** The platform's recovery for one object: its database as it was at each marked moment. */
class FakeRecovery implements PointInTimeStorage {
  private readonly marks: { at: number; bookmark: string; image: SqliteImage }[] = []
  private pending: string | null = null
  readonly calls: string[] = []

  constructor(private readonly object: FakeProjectObject) {}

  /** The platform keeps every moment; the test marks the ones it will ask for. */
  mark(at: number): string {
    const bookmark = `bookmark-${this.marks.length + 1}`
    this.marks.push({ at, bookmark, image: imageOf(this.object.db) })
    return bookmark
  }

  async getBookmarkForTime(timestamp: number): Promise<string> {
    this.calls.push(`getBookmarkForTime ${timestamp}`)
    const mark = [...this.marks].reverse().find((candidate) => candidate.at <= timestamp)
    if (!mark) throw new Error('no such time')
    return mark.bookmark
  }

  async onNextSessionRestoreBookmark(bookmark: string): Promise<string> {
    this.calls.push(`onNextSessionRestoreBookmark ${bookmark}`)
    if (!this.marks.some((mark) => mark.bookmark === bookmark)) throw new Error('no such bookmark')
    this.pending = bookmark
    // The bookmark that undoes it: the database as it is now.
    return this.mark(this.object.harness.now)
  }

  /** The next session: a fresh database holding the moment asked for, or the same one. */
  nextSession(): DatabaseSync | null {
    const mark = this.marks.find((candidate) => candidate.bookmark === this.pending)
    this.pending = null
    return mark ? databaseFrom(Sqlite!, mark.image) : null
  }
}

/** One project's object: its database, its core, the copy, and the route's object side. */
class FakeProjectObject {
  db: DatabaseSync
  harness: Harness
  readonly recovery: FakeRecovery
  readonly history = { first: new FakeBucket(), copy: new FakeBucket() }
  readonly files = { first: new FakeFileBucket(), copy: new FakeFileBucket() }
  restarts = 0

  /** `withCopies` false: no copy binding yet (A30), so the object writes the first buckets alone. */
  constructor(
    readonly deletions: CopyDeletions,
    private readonly withCopies = true,
  ) {
    this.db = new Sqlite!(':memory:')
    this.harness = this.buildHarness(1_790_000_000_000)
    this.recovery = new FakeRecovery(this)
  }

  private buildHarness(now: number): Harness {
    const nowMs = () => this.harness?.now ?? now
    const harness = new Harness(projectSql(this.db), {
      history: historyWithCopy(this.history.first, this.withCopies ? this.history.copy : null, this.deletions, nowMs),
      files: filesWithCopy(this.files.first, this.withCopies ? this.files.copy : null, this.deletions, nowMs),
    })
    harness.now = now
    return harness
  }

  /** `deleteAll()` after the core's purge: the object's database is empty. */
  deleteAll(): void {
    this.db = new Sqlite!(':memory:')
    this.harness = this.buildHarness(this.harness.now)
  }

  /** `ctx.abort()`: everyone is closed out, and the object starts again over its next session. */
  private abort(): never {
    const restored = this.recovery.nextSession()
    if (restored) this.db = restored
    this.harness = this.buildHarness(this.harness.now)
    this.restarts += 1
    throw new Error('The Durable Object was reset.')
  }

  async fetch(request: Request): Promise<Response> {
    const answer = await handleRoomRestoreRequest(request, {
      storage: this.recovery,
      abort: () => this.abort(),
      bringBack: () =>
        bringBackProject(this.harness.core, {
          history: { first: this.history.first, copy: this.withCopies ? this.history.copy : null },
          files: { first: this.files.first, copy: this.withCopies ? this.files.copy : null },
          deletions: this.deletions,
          nowMs: () => this.harness.now,
        }),
    })
    return answer ?? new Response('Not found.', { status: 404 })
  }
}

function setup(withCopies = true) {
  const d1 = migratedSqlite(Sqlite!)
  const deletions = new D1CopyDeletions(d1OverSqlite(d1))
  const object = new FakeProjectObject(deletions, withCopies)
  const rooms = { idFromName: (name: string) => name, get: () => ({ fetch: (request: Request) => object.fetch(request) }) }
  const restore = (body: unknown) =>
    handleRestoreRequest(
      new Request(`https://share.katibstudio.com/admin/projects/${PROJECT}/restore`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${ADMIN_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
      new URL(`https://share.katibstudio.com/admin/projects/${PROJECT}/restore`),
      { secret: ADMIN_KEY, rooms, nowMs: () => object.harness.now },
    )
  const rows = () => d1.prepare('SELECT bucket, key FROM copy_deletion ORDER BY bucket, key').all() as { bucket: string; key: string }[]
  return { object, restore, rows }
}

/** A person opens the project, types `text` at the end of the section, and leaves; the version is
 *  kept two minutes after the change, by the history's alarm (S-14, `HISTORY_QUIET_MS`). */
async function typeAndLeave(harness: Harness, name: string, text: string): Promise<void> {
  const pipe: Pipe = harness.open(name, name, 'editor')
  await harness.settle()
  type(pipe, 'd1', 's1', text)
  await harness.settle()
  harness.now += HISTORY_QUIET_MS
  harness.alarms.at = null
  await harness.core.onAlarm()
  await harness.drop(pipe)
}

const manuscript = (harness: Harness) => {
  const content = harness.core.exportContent()
  const d1 = content?.documents.find((document) => document.documentId === 'd1')
  return d1 ? sectionText(canvasSchema.nodeFromJSON(d1.doc), 's1') : null
}

describe.skipIf(!Sqlite)('a restore, tried', () => {
  it('restores a project deleted forever into a fresh database, and reads it back whole', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { object, restore, rows } = setup()
    const start = object.harness
    expect(await start.core.create(PROJECT, 'owner', seed())).toBe('created')
    await start.core.onAlarm()
    expect(await start.core.putFile('m1', new TextEncoder().encode('the interview').buffer as ArrayBuffer, 'application/pdf')).toBe('ok')
    await typeAndLeave(start, 'ana', 'A')
    const before = start.core.listHistory('d1', null, 50, null)!.versions
    const timeOfA = start.now
    object.recovery.mark(timeOfA)
    start.now += 60_000
    await typeAndLeave(start, 'ben', 'B')
    expect(manuscript(object.harness)).toBe('OneAB')

    // Deleted forever: the core empties its storage and R2, then the object's storage goes.
    await object.harness.core.purge()
    object.deleteAll()
    expect([...object.history.first.objects.keys()].filter((key) => key.startsWith(`${PROJECT}/`))).toEqual([])
    expect(object.files.first.objects.size).toBe(0)
    expect(object.history.copy.objects.size).toBeGreaterThan(0)
    expect(object.files.copy.objects.size).toBe(1)
    expect(rows().length).toBe(object.history.copy.objects.size + 1)
    expect(object.harness.core.exportContent()).toBeNull()

    object.harness.now += 5 * 60_000
    const answer = (await restore({ at: timeOfA }))!
    expect(answer.status).toBe(200)
    const body = (await answer.json()) as { undo: string; broughtBack: { history: number; files: number; fromCopy: number } }
    expect(body.undo).toMatch(/^bookmark-/)
    expect(object.recovery.calls).toEqual([`getBookmarkForTime ${timeOfA}`, 'onNextSessionRestoreBookmark bookmark-1'])
    expect(object.restarts).toBe(1)
    expect(body.broughtBack.files).toBe(1)
    expect(body.broughtBack.fromCopy).toBeGreaterThan(1)

    // Read back whole, from the restored object in its new session.
    const restored = object.harness
    expect(manuscript(restored)).toBe('OneA')
    const versions = restored.core.listHistory('d1', null, 50, null)!.versions
    expect(versions).toEqual(before)
    for (const version of versions) {
      const reading = await restored.core.historyVersion('d1', version.id, null)
      expect(reading, `version ${version.id}`).not.toBeNull()
    }
    const latest = (await restored.core.historyVersion('d1', versions[0]!.id, null))!
    expect(sectionText(canvasSchema.nodeFromJSON(latest.doc), 's1')).toBe('OneA')
    const file = (await restored.core.getFile('m1', null))!
    expect(new TextDecoder().decode(file.bytes)).toBe('the interview')
    expect(file.contentType).toBe('application/pdf')
    // Brought back to the first buckets, so nothing waits on the copy any more, and only what the
    // restored project does not name (the version holding B) still goes in 30 days.
    expect(object.files.first.objects.has(`${PROJECT}/m1`)).toBe(true)
    expect(rows().every((row) => row.bucket === 'history')).toBe(true)
    expect(rows().length).toBeGreaterThan(0)
    for (const row of rows()) expect(object.history.first.objects.has(row.key)).toBe(false)
  })

  it('takes a live project back to an earlier time, and the bookmark it answers puts it back', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { object, restore } = setup()
    expect(await object.harness.core.create(PROJECT, 'owner', seed())).toBe('created')
    await object.harness.core.onAlarm()
    await typeAndLeave(object.harness, 'ana', 'A')
    const timeOfA = object.harness.now
    object.recovery.mark(timeOfA)
    object.harness.now += 60_000
    await typeAndLeave(object.harness, 'ben', 'B')

    const first = (await (await restore({ at: timeOfA }))!.json()) as { undo: string }
    expect(manuscript(object.harness)).toBe('OneA')
    expect(object.harness.core.listHistory('d1', null, 50, null)!.versions).toHaveLength(2)

    const undone = (await restore({ bookmark: first.undo }))!
    expect(undone.status).toBe(200)
    expect(manuscript(object.harness)).toBe('OneAB')
    expect(object.harness.core.listHistory('d1', null, 50, null)!.versions).toHaveLength(3)
  })

  it('answers 500 with the undo bookmark when the copy cannot be read back, so nothing is lost', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { object, restore } = setup()
    expect(await object.harness.core.create(PROJECT, 'owner', seed())).toBe('created')
    await object.harness.core.onAlarm()
    object.recovery.mark(object.harness.now)
    object.harness.now += 60_000
    object.history.first.failing = true
    object.history.copy.failing = true
    const answer = (await restore({ at: object.harness.now - 60_000 }))!
    expect(answer.status).toBe(500)
    const body = (await answer.json()) as { undo: string; broughtBack: null }
    expect(body.undo).toMatch(/^bookmark-/)
    expect(body.broughtBack).toBeNull()
  })

  it('restores a live project by its own recovery alone while there is no copy bucket yet', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { object, restore, rows } = setup(false)
    expect(await object.harness.core.create(PROJECT, 'owner', seed())).toBe('created')
    await object.harness.core.onAlarm()
    await typeAndLeave(object.harness, 'ana', 'A')
    const timeOfA = object.harness.now
    object.recovery.mark(timeOfA)
    object.harness.now += 60_000
    await typeAndLeave(object.harness, 'ben', 'B')
    expect(object.history.copy.objects.size).toBe(0)

    const answer = (await restore({ at: timeOfA }))!
    expect(answer.status).toBe(200)
    const body = (await answer.json()) as { undo: string; broughtBack: { history: number; files: number; fromCopy: number } }
    expect(body.broughtBack.fromCopy).toBe(0)
    expect(body.broughtBack.files).toBe(0)
    expect(manuscript(object.harness)).toBe('OneA')
    for (const version of object.harness.core.listHistory('d1', null, 50, null)!.versions) {
      expect(await object.harness.core.historyVersion('d1', version.id, null)).not.toBeNull()
    }
    expect(object.history.copy.objects.size).toBe(0)
    expect(rows()).toEqual([])
  })
})
