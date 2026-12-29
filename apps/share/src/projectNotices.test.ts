/**
 * Comment emails, on the project's object (S-9, S-15): studios — real `SharedProjectClient`s — add
 * comments and replies through the real `ProjectRoomCore` on `node:sqlite`
 * (`testSupport/projectRoomFakes.ts`); the object keeps a notice for each, waits
 * `NOTICE_WAIT_MS`, and hands them on once. Every one within the wait goes together;
 * a refused change keeps nothing; the history keeps its own time. Who is emailed, and the emails
 * themselves, are `commentNotices.test.ts`.
 */

import { describe, expect, it } from 'vitest'
import { HISTORY_QUIET_MS, commentToRecord } from '@katib/core/sharedProject'
import { NOTICE_WAIT_MS } from './commentNotices'
import { readProjectSeed } from './projectRoom'
import { loadDatabaseSync } from './testSupport/sqliteD1'
import { Harness, makeDoc, sqliteProjectSql, type Pipe } from './testSupport/projectRoomFakes'

const DatabaseSync = await loadDatabaseSync()
const PROJECT = 'project-1'
const ana = { id: 'ana', name: 'Ana' }
const cam = { id: 'cam', name: 'Cam' }

async function setup() {
  const { sql, db } = sqliteProjectSql(DatabaseSync!)
  const harness = new Harness(sql).withNotices()
  const reading = readProjectSeed({
    name: 'Episode 12',
    documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }],
    collections: {
      project: { [PROJECT]: { title: 'Episode 12' } },
      projectDocuments: { d1: { order: 'a0' } },
      comments: { 'd1:c0': commentToRecord({ id: 'c0', documentId: 'd1', body: 'Check this', anchor: { quote: 'One' }, author: ana, state: 'open', order: 'a0' }) },
    },
  })
  if (!reading.ok) throw new Error('the seed should read')
  expect(await harness.core.create(PROJECT, 'ana', reading.seed)).toBe('created')
  await fire(harness) // the project as it was shared: its first history
  return { harness, db }
}

/** The alarm goes off, as the platform runs it: the alarm that fired is gone, and the object
 *  sets the next one itself. */
async function fire(harness: Harness): Promise<void> {
  harness.alarms.at = null
  await harness.core.onAlarm()
}

async function join(harness: Harness, name: string, userId: string, role: 'owner' | 'editor' | 'commenter' | 'viewer'): Promise<Pipe> {
  const pipe = harness.open(name, userId, role)
  await harness.settle()
  return pipe
}

function newComment(pipe: Pipe, id: string, body: string, author = { id: pipe.userId, name: pipe.name }) {
  pipe.client.changeRecords([
    { op: 'create', collection: 'comments', id: `d1:${id}`, properties: { id, documentId: 'd1', body, anchor: { quote: 'One' }, author, state: 'open', order: 'a1' } },
  ])
}

function reply(pipe: Pipe, commentRecord: string, id: string, body: string) {
  pipe.client.changeRecords([{ op: 'set', collection: 'comments', id: commentRecord, properties: { [`reply:${id}`]: { id, body, createdAt: '2026-09-24T10:00:00.000Z', updatedAt: '2026-09-24T10:00:00.000Z', author: { id: pipe.userId, name: pipe.name } } } }])
}

describe.skipIf(!DatabaseSync)('comment emails on the project\'s object (S-9)', () => {
  it('keeps a notice for a comment and a reply, and hands them on once, after the wait', async () => {
    const { harness, db } = await setup()
    const camPipe = await join(harness, 'Cam', 'cam', 'commenter')
    reply(camPipe, 'd1:c0', 'r1', 'Agreed')
    await harness.settle()
    expect((db.prepare('SELECT COUNT(*) AS n FROM notice').get() as { n: number }).n).toBe(1)
    const start = harness.now
    // The history comes first, two minutes after the change, and sends nothing; then the alarm
    // is the notice's.
    expect(harness.alarms.at).toBe(start + HISTORY_QUIET_MS)
    harness.now = start + HISTORY_QUIET_MS
    await fire(harness)
    expect(harness.noticesSent).toEqual([])
    expect(harness.alarms.at).toBe(start + NOTICE_WAIT_MS)

    // Nothing goes until the alarm does.
    harness.now = start + NOTICE_WAIT_MS
    await fire(harness)
    expect(harness.noticesSent).toHaveLength(1)
    expect(harness.noticesSent[0]!.projectId).toBe(PROJECT)
    expect(harness.noticesSent[0]!.notices).toEqual([
      expect.objectContaining({ kind: 'reply', commentId: 'c0', replyId: 'r1', authorId: 'cam', authorName: 'Cam', quote: 'One', text: 'Agreed', participants: ['ana'] }),
    ])
    // Sent once: nothing is waiting, and a later alarm sends nothing more.
    expect((db.prepare('SELECT COUNT(*) AS n FROM notice').get() as { n: number }).n).toBe(0)
    harness.now += NOTICE_WAIT_MS
    await fire(harness)
    expect(harness.noticesSent).toHaveLength(1)
  })

  it('puts every comment within the wait together, whoever wrote it, and keeps the history\'s own time (S-15)', async () => {
    const { harness } = await setup()
    const anaPipe = await join(harness, 'Ana', 'ana', 'owner')
    const camPipe = await join(harness, 'Cam', 'cam', 'commenter')
    const start = harness.now
    newComment(camPipe, 'c1', 'First')
    await harness.settle()
    harness.now += 60_000
    newComment(camPipe, 'c2', 'Second')
    newComment(anaPipe, 'c3', 'Mine', ana)
    await harness.settle()

    // The history first, at its own time, two minutes after the last change: no notice is due.
    // The alarm set for the first change finds it not yet due, and waits again.
    const versions = harness.core.listHistory('d1', null, 50, null)!.versions.length
    expect(harness.alarms.at).toBe(start + HISTORY_QUIET_MS)
    harness.now = start + HISTORY_QUIET_MS
    await fire(harness)
    expect(harness.core.listHistory('d1', null, 50, null)!.versions.length).toBe(versions)
    expect(harness.alarms.at).toBe(start + 60_000 + HISTORY_QUIET_MS)
    harness.now = start + 60_000 + HISTORY_QUIET_MS
    await fire(harness)
    expect(harness.core.listHistory('d1', null, 50, null)!.versions.length).toBeGreaterThan(versions)
    expect(harness.noticesSent).toEqual([])

    // All three are due together, at the first one's time: Figma's "every 30 minutes".
    expect(harness.alarms.at).toBe(start + NOTICE_WAIT_MS)
    harness.now = start + NOTICE_WAIT_MS
    await fire(harness)
    // In one batch; the mailer puts them in the order they were written (`emailsFor`).
    expect(harness.noticesSent).toHaveLength(1)
    const sent = harness.noticesSent[0]!.notices.map((notice) => `${notice.authorId}:${notice.commentId}`)
    expect(sent.sort()).toEqual(['ana:c3', 'cam:c1', 'cam:c2'])
  })

  it('keeps nothing for a change the object refuses, or a comment in someone else\'s name', async () => {
    const { harness, db } = await setup()
    const camPipe = await join(harness, 'Cam', 'cam', 'commenter')
    const edPipe = await join(harness, 'Ed', 'ed', 'editor')
    // A commenter may not resolve Ana's comment: refused, and nothing kept.
    camPipe.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:c0', properties: { state: 'resolved', 'reply:r9': { id: 'r9', body: 'x', author: cam } } }])
    // An editor putting back a comment of Ana's: accepted, and not a new comment of Ed's.
    newComment(edPipe, 'c5', 'Put back', ana)
    await harness.settle()
    expect((db.prepare('SELECT COUNT(*) AS n FROM notice').get() as { n: number }).n).toBe(0)
  })

  it('tries again later when who gets them cannot be read', async () => {
    const { harness } = await setup()
    const camPipe = await join(harness, 'Cam', 'cam', 'commenter')
    newComment(camPipe, 'c1', 'First')
    await harness.settle()
    harness.noticesFailing = true
    harness.now += NOTICE_WAIT_MS
    await fire(harness)
    expect(harness.noticesSent).toEqual([])
    expect(harness.alarms.at).toBe(harness.now + 60_000)
    harness.noticesFailing = false
    harness.now += 60_000
    await fire(harness)
    expect(harness.noticesSent.map((batch) => batch.notices.map((notice) => notice.commentId))).toEqual([['c1']])
  })
})
