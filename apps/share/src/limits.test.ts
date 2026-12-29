/**
 * Limits on use (G-2; ADR 0240 point 4, as ADR 0248 and ADR 0249 amend it): the numbers
 * (`limits.ts`), and what the project's object does with them, the real `ProjectRoomCore` over
 * `node:sqlite` (`testSupport/projectRoomFakes.ts`): it tells the list what the project holds,
 * only the writer's own, it refuses a new document at the owner's storage limit while typing goes
 * on, and past 30 days it keeps only the named versions and each document's latest. The routes'
 * own limits are in `sharingRoutes.test.ts`.
 */

import { describe, expect, it } from 'vitest'
import { hourOf, LIMITS_ON_USE, DAY_MS, HOUR_MS } from './limits'
import { documentSnapshotKey, readProjectSeed, recordsSnapshotKey, type ProjectSeed } from './projectRoom'
import { loadDatabaseSync } from './testSupport/sqliteD1'
import { Harness, makeDoc, sectionText, sqliteProjectSql, type } from './testSupport/projectRoomFakes'
import { canvasSchema } from '@katib/core/canvasSchema'

const DatabaseSync = await loadDatabaseSync()
const PROJECT = 'project-1'
const NOW = 1_790_000_000_000

describe('the numbers (G-2)', () => {
  it('are ADR 0249\'s own: 50 invitations a day for everyone, 20 people, 20 an hour, 1 GB, 25 MB a file, 30 days of versions', () => {
    expect(LIMITS_ON_USE).toMatchObject({
      invitations: 50,
      peoplePerProject: 20,
      waitingPerProject: 20,
      sharesAnHour: 20,
      storageGigabytes: 1,
      storageBytes: 1024 * 1024 * 1024,
      fileMegabytes: 25,
      fileBytes: 25 * 1024 * 1024,
      historyKeepsEveryMs: 30 * DAY_MS,
    })
  })

  it('counts by the hour', () => {
    expect(hourOf(NOW)).toBe(Math.floor(NOW / HOUR_MS))
  })
})

function seed(): ProjectSeed {
  const reading = readProjectSeed({
    name: 'Episode 12',
    documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() }],
    collections: { project: { [PROJECT]: { title: 'Episode 12' } }, projectDocuments: { d1: { order: 'a0' } } },
  })
  if (!reading.ok) throw new Error('the seed should read')
  return reading.seed
}

async function setup() {
  const { sql, db } = sqliteProjectSql(DatabaseSync!)
  const harness = new Harness(sql)
  harness.now = NOW
  expect(await harness.core.create(PROJECT, 'owner', seed())).toBe('created')
  await harness.core.onAlarm()
  return { harness, db }
}

describe.skipIf(!DatabaseSync)('the project\'s object and the limits (G-2)', () => {
  it('tells the list what the project holds: the versions of the writing its history keeps, never the server\'s own logs', async () => {
    const { harness, db } = await setup()
    const inR2 = () => [...harness.bucket.objects.values()].reduce((sum, object) => sum + new TextEncoder().encode(object.body).length, 0)
    expect(harness.touched.at(-1)).toEqual({ projectId: PROJECT, at: NOW, bytes: inR2() })
    expect(harness.core.bytesHeld()).toBe(inR2())
    // Typing grows the step log and the change log, which the writer never pays for; the next
    // version of the writing counts.
    const owner = harness.open('owner', 'owner', 'owner')
    await harness.settle()
    type(owner, 'd1', 's1', ' more')
    await harness.settle()
    const logged = Number((db.prepare('SELECT COUNT(*) AS n FROM step_batch').get() as { n: number }).n)
    expect(logged).toBeGreaterThan(0)
    harness.now = NOW + 1000
    await harness.core.writeHistory()
    expect(harness.core.bytesHeld()).toBe(inR2())
    expect(harness.touched.at(-1)!.bytes).toBe(inR2())
  })

  it('refuses a new document at the owner\'s storage limit, and never refuses typing', async () => {
    const { harness } = await setup()
    const owner = harness.open('owner', 'owner', 'owner')
    await harness.settle()
    harness.storageIsFull = true
    const refused: string[] = []
    owner.client.subscribe((event) => {
      if (event.type === 'refused') refused.push(event.reason)
    })
    owner.client.addDocument('d2', makeDoc([{ id: 't1', text: 'New' }]))
    await harness.settle()
    expect(refused).toEqual(['storage-full'])
    expect(harness.store.document('d2')).toBeNull()
    type(owner, 'd1', 's1', ' more')
    await harness.settle()
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('One more')
    expect(owner.client.unconfirmed()).toBe(0)
  })

  it('keeps every version for 30 days, then only the named ones and the document\'s latest', async () => {
    const { harness } = await setup()
    const owner = harness.open('owner', 'owner', 'owner')
    await harness.settle()
    // A version a day for 140 days, the tenth named: at the last, every unnamed one older than
    // 30 days is merged, and the named one is kept.
    for (let day = 0; day < 140; day += 1) {
      harness.now = NOW + day * DAY_MS
      type(owner, 'd1', 's1', '.')
      await harness.settle()
      await harness.core.writeHistory()
      if (day === 9) {
        const tenth = harness.store.lastHistory('d1')!
        harness.core.nameVersion('d1', tenth.seq, 'The tenth', null)
      }
    }
    const all = harness.core.listHistory('d1', null, 1000, null)!.versions
    const recent = all.filter((version) => version.at >= harness.now - 30 * DAY_MS)
    const older = all.filter((version) => version.at < harness.now - 30 * DAY_MS)
    expect(recent.length).toBeGreaterThanOrEqual(30)
    // Of the older ones, only the named one is left.
    expect(older.map((version) => version.name)).toEqual(['The tenth'])
    // Nothing a kept version reads was deleted.
    for (const version of all) expect(await harness.core.historyVersion('d1', version.id, null)).not.toBeNull()
  })

  it('keeps a document\'s latest version however old it is: the document as it stands', async () => {
    const { harness } = await setup()
    const owner = harness.open('owner', 'owner', 'owner')
    await harness.settle()
    // The Script's one version is the project as it was shared. Sixty days on, only another
    // document changes, and the history is written again.
    const [first] = harness.core.listHistory('d1', null, 1000, null)!.versions
    owner.client.addDocument('d2', makeDoc([{ id: 't1', text: 'Two' }]))
    await harness.settle()
    harness.now = NOW + 60 * DAY_MS
    type(owner, 'd2', 't1', '!')
    await harness.settle()
    await harness.core.writeHistory()
    expect(harness.core.listHistory('d1', null, 1000, null)!.versions.map((version) => version.id)).toEqual([first!.id])
    expect(await harness.core.historyVersion('d1', first!.id, null)).not.toBeNull()
  })

  it('moves a merged version\'s editors into the version after it, and deletes its snapshots from R2', async () => {
    const { harness } = await setup()
    const ana = harness.open('ana', 'ana', 'editor')
    const ben = harness.open('ben', 'ben', 'editor')
    await harness.settle()
    // The first version (ana's) is merged into the next (ben's) once it is older than 30 days.
    for (let day = 0; day < 2; day += 1) {
      harness.now = NOW + day * DAY_MS
      type(day === 0 ? ana : ben, 'd1', 's1', '.')
      await harness.settle()
      await harness.core.writeHistory()
    }
    const firstAnas = harness.store.history('d1', Number.MAX_SAFE_INTEGER, 1000).find((row) => JSON.parse(row.editors).includes('ana'))!
    const keyOfAnas = documentSnapshotKey(PROJECT, 'd1', firstAnas.version)
    expect(harness.bucket.objects.has(keyOfAnas)).toBe(true)
    harness.now = NOW + 140 * DAY_MS
    type(ben, 'd1', 's1', '!')
    await harness.settle()
    await harness.core.writeHistory()
    expect(harness.store.historyRow('d1', firstAnas.seq)).toBeNull()
    const next = harness.store.nextHistory('d1', firstAnas.seq)!
    expect(JSON.parse(next.editors)).toEqual(expect.arrayContaining(['ana', 'ben']))
    expect(harness.bucket.objects.has(keyOfAnas)).toBe(false)
    // The records snapshot the next version to be written reads is never deleted.
    expect(harness.bucket.objects.has(recordsSnapshotKey(PROJECT, Number(harness.store.meta('records_snapshot_seq'))))).toBe(true)
    // What was freed comes off what the project holds.
    const inR2 = [...harness.bucket.objects.entries()]
      .filter(([key]) => key.startsWith(`${PROJECT}/`))
      .reduce((sum, [, object]) => sum + new TextEncoder().encode(object.body).length, 0)
    expect(harness.core.bytesHeld()).toBe(inR2)
    expect(canvasSchema.nodeFromJSON((await harness.core.historyVersion('d1', next.seq, null))!.doc)).toBeTruthy()
  })
})
