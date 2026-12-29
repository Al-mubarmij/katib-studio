/**
 * Version history (S-7; ADR 0236 §1 point 7): the real `ProjectRoomCore` over the real queries
 * on `node:sqlite`, with studios that are real `SharedProjectClient`s, as `projectRoom.test.ts`
 * runs it (`testSupport/projectRoomFakes.ts`). Each history snapshot the server writes is a
 * version, with the people whose changes it holds; one version can be fetched whole, named,
 * and restored, and restoring adds a version and deletes nothing. Skips itself where
 * `node:sqlite` is missing, as the other SQLite suites do.
 */

import { describe, expect, it } from 'vitest'
import { canvasSchema } from '@katib/core/canvasSchema'
import { Step } from 'prosemirror-transform'
import { readProjectSeed, replaceSteps, type ProjectSeed } from './projectRoom'
import { MAX_STEPS_BEHIND } from './projectRoomStore'
import { loadDatabaseSync } from './testSupport/sqliteD1'
import { Harness, makeDoc, sectionText, sqliteProjectSql, type, type Pipe } from './testSupport/projectRoomFakes'

const DatabaseSync = await loadDatabaseSync()

const PROJECT = 'project-1'

function seed(): ProjectSeed {
  const reading = readProjectSeed({
    name: 'Episode 12',
    documents: [
      { documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }, { id: 's2', text: 'Two' }]).toJSON() },
      { documentId: 'd2', doc: makeDoc([{ id: 't1', text: 'Alpha' }]).toJSON() },
    ],
    collections: {
      project: { [PROJECT]: { title: 'Episode 12' } },
      projectDocuments: { d1: { order: 'a0' }, d2: { order: 'a1' } },
      document: { d1: { formatId: 'format.video', status: 'draft' }, d2: { formatId: 'format.video', status: 'draft' } },
      comments: { 'd1:c0': { id: 'c0', documentId: 'd1', order: 'a0', body: 'Check this' } },
    },
  })
  if (!reading.ok) throw new Error('the seed should read')
  return reading.seed
}

/** The project as it was shared, its first versions written. */
async function setup() {
  const { sql } = sqliteProjectSql(DatabaseSync!)
  const harness = new Harness(sql)
  expect(await harness.core.create(PROJECT, 'owner', seed())).toBe('created')
  await harness.core.onAlarm()
  return harness
}

async function join(harness: Harness, name: string, role: 'owner' | 'editor' | 'commenter' | 'viewer'): Promise<Pipe> {
  const pipe = harness.open(name, name, role)
  await harness.settle()
  expect(pipe.client.status()).toBe('live')
  return pipe
}

const text = (json: unknown, sectionId: string) => sectionText(canvasSchema.nodeFromJSON(json), sectionId)

describe.skipIf(!DatabaseSync)('a shared document\'s version history', () => {
  it('lists each snapshot as a version, newest first, with the people whose changes it holds', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    const ben = await join(harness, 'ben', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    ben.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:c0', properties: { body: 'Check this again' } }])
    await harness.settle()
    harness.now += 60_000
    await harness.drop(ana)
    await harness.drop(ben)
    await harness.historyDue() // two minutes after the last change: the history is written

    const d1 = harness.core.listHistory('d1', null, 50, null)!
    expect(d1.versions.map((version) => version.editors)).toEqual([['ana', 'ben'], ['owner']])
    expect(d1.versions[0]!.at).toBe(harness.now)
    expect(d1.versions[0]!.id).toBeGreaterThan(d1.versions[1]!.id)
    expect(d1.named).toEqual([])
    expect(d1.next).toBeNull()
    expect(d1.colors).toEqual({ owner: 0, ana: 1, ben: 2 })
    // The other document did not change: it has only the version it was shared as.
    expect(harness.core.listHistory('d2', null, 50, null)!.versions.map((version) => version.editors)).toEqual([['owner']])

    // A page at a time.
    const first = harness.core.listHistory('d1', null, 1, null)!
    expect(first.versions).toHaveLength(1)
    expect(first.next).toBe(first.versions[0]!.id)
    const second = harness.core.listHistory('d1', first.next, 1, null)!
    expect(second.versions.map((version) => version.editors)).toEqual([['owner']])
    expect(second.named).toBeNull()
    expect(second.next).toBeNull()
  })

  it('writes no version for a document when nothing of it changed', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    // A change to the project's own record belongs to no document.
    ana.client.changeRecords([{ op: 'set', collection: 'project', id: PROJECT, properties: { title: 'Episode 13' } }])
    await harness.settle()
    await harness.drop(ana)
    await harness.historyDue()
    expect(harness.core.listHistory('d1', null, 50, null)!.versions).toHaveLength(1)
    expect(harness.core.listHistory('d2', null, 50, null)!.versions).toHaveLength(1)
  })

  it('fetches one version as it was: its manuscript, its records, the one before, and whose each step is', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    const ben = await join(harness, 'ben', 'editor')
    type(ana, 'd1', 's1', 'a')
    type(ben, 'd1', 's2', 'b')
    await harness.settle()
    ben.client.moveSection('d1', 's2', 's1')
    await harness.settle()
    await harness.historyDue()
    const [latest, first] = harness.core.listHistory('d1', null, 50, null)!.versions
    // Later changes do not reach back into it.
    type(ana, 'd1', 's1', 'z')
    await harness.settle()
    await harness.historyDue()

    const reading = (await harness.core.historyVersion('d1', latest!.id, null))!
    expect(text(reading.doc, 's1')).toBe('Onea')
    expect(text(reading.doc, 's2')).toBe('Twob')
    expect(Object.keys(reading.records.comments ?? {})).toEqual(['d1:c0'])
    expect(reading.records.document).toEqual({ d1: { formatId: 'format.video', status: 'draft' } })
    expect(reading.records.projectDocuments).toBeUndefined()
    expect(reading.previous?.id).toBe(first!.id)
    expect(text(reading.previous!.doc, 's1')).toBe('One')
    // Ana's keystroke, Ben's, and the two steps of Ben's move, which the server made.
    expect(reading.steps?.authors).toEqual(['ana', 'ben', 'ben', 'ben'])
    let doc = canvasSchema.nodeFromJSON(reading.previous!.doc)
    for (const step of reading.steps!.steps) doc = Step.fromJSON(canvasSchema, step).apply(doc).doc!
    expect(doc.toJSON()).toEqual(reading.doc)
    expect(reading.colors).toEqual({ ana: 1, ben: 2 })

    const oldest = (await harness.core.historyVersion('d1', first!.id, null))!
    expect(oldest.previous).toBeNull()
    expect(oldest.steps).toBeNull()
    expect(await harness.core.historyVersion('d1', 9999, null)).toBeNull()
  })

  it('says it no longer knows whose the steps are once the step log has let them go', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    await harness.historyDue()
    const [latest] = harness.core.listHistory('d1', null, 50, null)!.versions
    harness.sql.exec('DELETE FROM step_batch')
    const reading = (await harness.core.historyVersion('d1', latest!.id, null))!
    expect(text(reading.doc, 's1')).toBe('Onea')
    expect(reading.previous).not.toBeNull()
    expect(reading.steps).toBeNull()
  })

  it('names a version, renames it, and takes the name away', async () => {
    const harness = await setup()
    const [version] = harness.core.listHistory('d1', null, 50, null)!.versions
    expect(harness.core.nameVersion('d1', version!.id, 'As shared', null)).toBe(true)
    expect(harness.core.listHistory('d1', null, 50, null)!.named).toEqual([{ ...version, name: 'As shared' }])
    expect(harness.core.nameVersion('d1', version!.id, 'First draft', null)).toBe(true)
    expect(harness.core.listHistory('d1', null, 50, null)!.versions[0]!.name).toBe('First draft')
    expect(harness.core.nameVersion('d1', version!.id, null, null)).toBe(true)
    expect(harness.core.listHistory('d1', null, 50, null)!.named).toEqual([])
    expect(harness.core.nameVersion('d1', 9999, 'Nothing', null)).toBe(false)
    // A version is one document's: another document has no version at that change.
    const ana = await join(harness, 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    await harness.historyDue()
    const [typed] = harness.core.listHistory('d1', null, 50, null)!.versions
    expect(harness.core.nameVersion('d2', typed!.id, 'Not this document\'s', null)).toBe(false)
  })

  // "Name current version" (S-14; `version-history-in-a-document.md` row 4): the document as it
  // is now, kept as a version and named, without waiting for the history's time.
  it('keeps the document as it is now as a version and names it, or keeps it as it is', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    expect(harness.core.listHistory('d1', null, 50, null)!.versions).toHaveLength(1)
    const id = await harness.core.keepCurrentVersion('d1', 'Second pass', null)
    const listing = harness.core.listHistory('d1', null, 50, null)!
    expect(listing.versions).toHaveLength(2)
    expect(listing.versions[0]).toMatchObject({ id, name: 'Second pass', editors: ['ana'] })
    expect(text((await harness.core.historyVersion('d1', id!, null))!.doc, 's1')).toBe('Onea')
    // Nothing changed since: the same version, named again; no name keeps the one it has.
    expect(await harness.core.keepCurrentVersion('d1', 'Second draft', null)).toBe(id)
    expect(await harness.core.keepCurrentVersion('d1', null, null)).toBe(id)
    expect(harness.core.listHistory('d1', null, 50, null)!.versions[0]).toMatchObject({ id, name: 'Second draft' })
    expect(await harness.core.keepCurrentVersion('no-such-document', 'x', null)).toBeNull()
  })

  // One colour per person (S-14, the audit's finding 12): the colour of their caret is the
  // colour of their changes in every version, given the first time they join.
  it('gives each person one colour, their caret\'s and their changes\'', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    const ben = await join(harness, 'ben', 'editor')
    const cy = await join(harness, 'cy', 'editor')
    // Ben and Cy change it; Ana never does.
    type(cy, 'd1', 's1', 'c')
    await harness.settle()
    type(ben, 'd1', 's2', 'b')
    await harness.settle()
    await harness.historyDue()
    const carets = new Map(ana.client.people().map((person) => [person.userId, person.color]))
    expect(Object.fromEntries(carets)).toEqual({ ana: 1, ben: 2, cy: 3 })
    const { colors } = harness.core.listHistory('d1', null, 50, null)!
    expect(colors).toEqual({ owner: 0, ben: 2, cy: 3 })
    // The same after the object is thrown away and Cy comes back.
    harness.rebuildCore()
    await harness.drop(cy)
    harness.reopen(cy, 'editor')
    await harness.settle()
    expect(ana.client.people().find((person) => person.userId === 'cy')?.color).toBe(3)
  })

  it('restoring adds a version on top, keeps the page as it was, deletes nothing, and everyone converges', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    const ben = await join(harness, 'ben', 'owner')
    const [shared] = harness.core.listHistory('d1', null, 50, null)!.versions
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    ben.client.changeRecords([{ op: 'delete', collection: 'comments', id: 'd1:c0' }])
    await harness.settle()
    harness.now += 60_000
    await harness.historyDue()
    // Typed since the last snapshot: not yet in any version.
    type(ana, 'd1', 's1', 'z')
    await harness.settle()
    harness.now += 60_000

    const outcome = await harness.core.restoreVersion('d1', shared!.id, { userId: 'ben', role: 'owner', only: null, until: null }, 'Restored from 10:00')
    expect(outcome.ok).toBe(true)
    await harness.settle()

    const versions = harness.core.listHistory('d1', null, 50, null)!
    expect(versions.versions.map((version) => [version.name, version.editors])).toEqual([
      ['Restored from 10:00', ['ben']],
      [null, ['ana']], // the page as it was when Ben pressed Restore
      [null, ['ana', 'ben']],
      [null, ['owner']],
    ])
    expect(outcome).toEqual({ ok: true, id: versions.versions[0]!.id })
    expect(versions.named?.map((version) => version.name)).toEqual(['Restored from 10:00'])

    // The document is the version's again: its text, and its comment, back under a new record.
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('One')
    const comments = harness.store.liveRecords().comments ?? {}
    expect(Object.values(comments).map((comment) => comment.body)).toEqual(['Check this'])
    expect(Object.keys(comments)[0]).not.toBe('d1:c0')
    // Both studios hold exactly what the server holds.
    for (const pipe of [ana, ben]) {
      expect(pipe.client.documentState('d1')!.doc.toJSON()).toEqual(harness.core.currentDocument('d1')!.doc.toJSON())
      expect(pipe.client.recordIds('comments')).toEqual(Object.keys(comments))
    }
    // Every version before it is there to go back to, as it was.
    const kept = (await harness.core.historyVersion('d1', versions.versions[1]!.id, null))!
    expect(text(kept.doc, 's1')).toBe('Oneaz')
    const restored = (await harness.core.historyVersion('d1', versions.versions[0]!.id, null))!
    expect(restored.steps?.authors.every((author) => author === 'ben')).toBe(true)
  })

  it('refuses a restore from a viewer or a commenter, and a version that is not there', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    await harness.historyDue()
    const [, shared] = harness.core.listHistory('d1', null, 50, null)!.versions
    for (const role of ['viewer', 'commenter'] as const) {
      expect(await harness.core.restoreVersion('d1', shared!.id, { userId: 'vic', role, only: null, until: null }, 'Restored')).toEqual({ ok: false, reason: 'not-allowed' })
    }
    expect(await harness.core.restoreVersion('d1', 9999, { userId: 'ana', role: 'editor', only: null, until: null }, 'Restored')).toEqual({ ok: false, reason: 'gone' })
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('Onea')
    expect(harness.core.listHistory('d1', null, 50, null)!.versions).toHaveLength(2)
  })

  it('trims the change log the way the step log is trimmed, and still lists and colours what it kept (the remains brief)', async () => {
    const harness = await setup()
    const ana = await join(harness, 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    await harness.core.writeHistory() // catches every document up: everything before this is free to trim

    // A great deal of unrelated history piles up — enough that the change log, left untrimmed,
    // would hold every row of it.
    for (let i = 0; i < MAX_STEPS_BEHIND + 50; i += 1) {
      harness.store.appendChange({ at: harness.now, userId: 'filler', clientId: 'server', kind: 'records', documentId: null, body: [] })
    }
    await harness.core.writeHistory() // catches up again, freeing all of it
    const beforeBen = harness.store.lastChangeSeq()
    expect(beforeBen).toBeGreaterThan(MAX_STEPS_BEHIND + 50)

    const ben = await join(harness, 'ben', 'editor')
    type(ben, 'd1', 's2', 'b')
    await harness.settle() // ben's own accepted change trims the log
    await harness.core.writeHistory()

    // The log itself stayed bounded — nowhere near the total number of changes ever made.
    const count = harness.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM change')[0]!.n
    expect(count).toBeGreaterThanOrEqual(MAX_STEPS_BEHIND)
    expect(count).toBeLessThanOrEqual(MAX_STEPS_BEHIND + 5)

    // History still lists every version it kept, and colours ana's and the owner's exactly as
    // it would have without any of it: `first_change` outlives the change-log rows the trim
    // removed (theirs among them — both are long gone from `change` by now).
    const listing = harness.core.listHistory('d1', null, 50, null)!
    expect(listing.versions.map((version) => version.editors)).toEqual([['ben'], ['ana'], ['owner']])
    expect(listing.colors.owner).toBe(0)
    expect(listing.colors.ana).toBe(1)
    expect(listing.colors.ben!).toBeGreaterThan(listing.colors.ana!)
  })

  it('finds the one replacement that makes a manuscript into another, or the whole of it', () => {
    const from = makeDoc([{ id: 's1', text: 'One' }, { id: 's2', text: 'Two' }])
    const to = makeDoc([{ id: 's1', text: 'Once' }, { id: 's3', text: 'Three' }])
    const steps = replaceSteps(from, to)!
    expect(steps.doc.eq(to)).toBe(true)
    expect(replaceSteps(from, from)!.steps).toHaveLength(0)
  })
})
