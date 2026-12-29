/**
 * The project server (S-3; ADR 0236 §4): several studios — real `SharedProjectClient`s from
 * `@katib/core/sharedProject` — against the real `ProjectRoomCore`, over the real queries on
 * `node:sqlite`, with the real canvas schema, in one process (`testSupport/projectRoomFakes.ts`).
 * Each scenario is one the brief names. Skips itself where `node:sqlite` is missing, as the
 * other SQLite suites do.
 */

import { describe, expect, it, vi } from 'vitest'
import { CANVAS_SCHEMA_VERSION, canvasSchema, upgradeCanvasJSONThrough, type CanvasUpgrade } from '@katib/core/canvasSchema'
import { ACCESS_ENDED_CLOSE_CODE, HISTORY_EVERY_MS, HISTORY_QUIET_MS, decodeServerFrame, newClientId, PieceJoiner, readWireText, SharedProjectClient, type ServerFrame } from '@katib/core/sharedProject'
import { pageSuggestions, settleSuggestions, suggestTransaction } from '@katib/core/sharedProject/suggestions'
import { CLIENT_STALE_MS, moveSteps, readProjectAccess, readProjectSeed, type ProjectSeed } from './projectRoom'
import { LIMITS_ON_USE } from './limits'
import { MAX_STEPS_BEHIND } from './projectRoomStore'
import { loggedText } from './testSupport/loggedText'
import { loadDatabaseSync } from './testSupport/sqliteD1'
import {
  deleteSection,
  endOfParagraph,
  Harness,
  makeDoc,
  sectionOrder,
  sectionText,
  sqliteProjectSql,
  type,
  type Pipe,
} from './testSupport/projectRoomFakes'

const DatabaseSync = await loadDatabaseSync()

const PROJECT = 'project-1'

function seed(): ProjectSeed {
  const reading = readProjectSeed({
    name: 'Episode 12',
    documents: [
      { documentId: 'd1', doc: makeDoc([{ id: 's1', text: 'One' }, { id: 's2', text: 'Two' }, { id: 's3', text: 'Three' }]).toJSON() },
      { documentId: 'd2', doc: makeDoc([{ id: 't1', text: 'Alpha' }]).toJSON() },
    ],
    collections: {
      project: { [PROJECT]: { title: 'Episode 12' } },
      projectDocuments: { d1: { order: 'a0' }, d2: { order: 'a1' } },
      comments: { c0: { documentId: 'd1', text: 'Check this' } },
    },
  })
  if (!reading.ok) throw new Error('the seed should read')
  return reading.seed
}

async function setup() {
  const { sql, db } = sqliteProjectSql(DatabaseSync!)
  const harness = new Harness(sql)
  expect(await harness.core.create(PROJECT, 'owner', seed())).toBe('created')
  return { harness, db }
}

/** Opens a studio for this person and runs it until it has joined. */
async function join(harness: Harness, name: string, userId: string, role: 'owner' | 'editor' | 'commenter' | 'viewer'): Promise<Pipe> {
  const pipe = harness.open(name, userId, role)
  await harness.settle()
  expect(pipe.client.status()).toBe('live')
  return pipe
}

/** Every studio and the server hold the same documents and the same records. */
function expectConverged(harness: Harness, pipes: readonly Pipe[]): void {
  for (const documentId of harness.store.documentIds()) {
    const server = harness.core.currentDocument(documentId)!
    for (const pipe of pipes) {
      const state = pipe.client.documentState(documentId)
      expect(state, `${pipe.name} holds ${documentId}`).toBeDefined()
      expect(pipe.client.unconfirmedSteps(documentId), `${pipe.name} has nothing waiting in ${documentId}`).toBe(0)
      expect(pipe.client.version(documentId)).toBe(server.version)
      expect(state!.doc.toJSON(), `${pipe.name}'s ${documentId}`).toEqual(server.doc.toJSON())
    }
  }
  const records = harness.store.liveRecords()
  for (const pipe of pipes) {
    for (const [collection, byId] of Object.entries(records)) {
      expect(pipe.client.recordIds(collection).sort(), `${pipe.name}'s ${collection}`).toEqual(Object.keys(byId).sort())
      for (const [id, properties] of Object.entries(byId)) expect(pipe.client.record(collection, id)).toEqual(properties)
    }
  }
}

/** What the server has sent this studio and it has not yet received, pieces joined. */
function framesSent(pipe: Pipe): ServerFrame[] {
  const joiner = new PieceJoiner()
  const frames: ServerFrame[] = []
  for (const text of pipe.socket.toClient) {
    const read = readWireText<ServerFrame>(text, joiner, decodeServerFrame)
    if (read && 'frame' in read) frames.push(read.frame)
  }
  return frames
}

describe.skipIf(!DatabaseSync)('the project server, with several studios', () => {
  it('sends a joining studio the whole project: every document, every record, its role', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ana', 'ana', 'editor')
    expect(editor.client.role()).toBe('editor')
    expect(editor.client.documentIds().sort()).toEqual(['d1', 'd2'])
    expect(sectionOrder(editor.client.documentState('d1')!.doc)).toEqual(['s1', 's2', 's3'])
    expect(editor.client.record('comments', 'c0')).toEqual({ documentId: 'd1', text: 'Check this' })
    // One colour per person: the owner who shared it has the first, the colour of their changes.
    expect(editor.client.people().map((person) => [person.name, person.color])).toEqual([['ana', 1]])
    expect(editor.client.colorOf('ana')).toBe(1)
  })

  it("tells a joining studio the colour of everyone given one, here or gone (S-17)", async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'commenter')
    const benColour = ana.client.colorOf('ben')
    expect(benColour).not.toBeNull()
    expect(benColour).not.toBe(ana.client.colorOf('ana'))
    await harness.drop(ben)
    const cam = await join(harness, 'cam', 'cam', 'editor')
    expect(cam.client.people().some((person) => person.userId === 'ben')).toBe(false)
    expect(cam.client.colorOf('ben')).toBe(benColour)
    expect(cam.client.colorOf('ana')).toBe(ana.client.colorOf('ana'))
  })

  it('two people typing in two documents at once converge', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    for (const char of 'hello') {
      type(ana, 'd1', 's1', char)
      type(ben, 'd2', 't1', char.toUpperCase())
      await harness.up(ben)
      await harness.up(ana)
      harness.down(ana)
      harness.down(ben)
    }
    await harness.settle()
    expectConverged(harness, [ana, ben])
    expect(sectionText(ana.client.documentState('d1')!.doc, 's1')).toBe('Onehello')
    expect(sectionText(ana.client.documentState('d2')!.doc, 't1')).toBe('AlphaHELLO')
  })

  it('two people moving one post end on the same day, and keep what each said of it besides (ADR 0258)', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    const cam = await join(harness, 'cam', 'cam', 'viewer')
    const move = (pipe: Pipe, properties: Record<string, unknown>) => pipe.client.changeRecords([{ op: 'set', collection: 'projectDocuments', id: 'd1', properties }])
    move(ana, { day: '2027-03-08', hour: '20:00' })
    await harness.settle()
    // At once: Ana to the 11th, Ben to the 12th with a stage; a viewer's move is refused.
    move(ana, { day: '2027-03-11' })
    move(ben, { day: '2027-03-12', episodeStage: 'approved' })
    move(cam, { day: '2027-03-30' })
    await harness.up(ben)
    await harness.up(ana)
    await harness.settle()
    expectConverged(harness, [ana, ben, cam])
    expect(ben.client.record('projectDocuments', 'd1')).toEqual({ order: 'a0', day: '2027-03-11', hour: '20:00', episodeStage: 'approved' })
  })

  it('two people typing in one document converge, neither losing a character', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'owner')
    for (let i = 0; i < 12; i += 1) {
      type(ana, 'd1', 's1', 'a')
      type(ben, 'd1', 's1', 'b')
      type(ben, 'd1', 's2', 'c')
      // Their steps cross: each is sent against the version before the other's landed.
      await harness.up(i % 2 === 0 ? ana : ben)
      await harness.up(i % 2 === 0 ? ben : ana)
      harness.down(ana)
      harness.down(ben)
    }
    await harness.settle()
    expectConverged(harness, [ana, ben])
    const s1 = sectionText(ana.client.documentState('d1')!.doc, 's1')!
    expect([...s1].filter((char) => char === 'a')).toHaveLength(12)
    expect([...s1].filter((char) => char === 'b')).toHaveLength(12)
    expect(sectionText(ana.client.documentState('d1')!.doc, 's2')).toBe(`Two${'c'.repeat(12)}`)
    expect(ana.client.droppedSteps('d1') + ben.client.droppedSteps('d1')).toBe(0)
  })

  it('a section move made while someone types in another section converges, and nothing is lost', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    type(ana, 'd1', 's1', 'x')
    type(ana, 'd1', 's1', 'y')
    const ref = ben.client.moveSection('d1', 's3', 's1')
    // The client does not move anything itself: it waits for the server.
    expect(sectionOrder(ben.client.documentState('d1')!.doc)).toEqual(['s1', 's2', 's3'])
    await harness.up(ben) // the move lands first
    await harness.up(ana) // Ana's typing, now one version behind, is passed over
    type(ana, 'd1', 's2', 'z') // and she keeps typing while the move is on its way to her
    harness.down(ana)
    harness.down(ben)
    await harness.settle()
    expectConverged(harness, [ana, ben])
    const doc = ana.client.documentState('d1')!.doc
    expect(sectionOrder(doc)).toEqual(['s3', 's1', 's2'])
    expect(sectionText(doc, 's1')).toBe('Onexy')
    expect(sectionText(doc, 's2')).toBe('Twoz')
    expect(sectionText(doc, 's3')).toBe('Three')
    expect(ben.client.pendingMoves()).toEqual([])
    expect(ana.client.droppedSteps('d1')).toBe(0)
    expect(harness.store.clientRef(ben.client.clientId)).toBe(ref)
  })

  it('refuses a move of a section someone else just deleted', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    const refusals: unknown[] = []
    ben.client.subscribe((event) => {
      if (event.type === 'refused') refusals.push(event)
    })
    deleteSection(ana, 'd1', 's2')
    const ref = ben.client.moveSection('d1', 's2', 's1')
    await harness.up(ana)
    await harness.up(ben)
    await harness.settle()
    expect(refusals).toEqual([{ type: 'refused', reason: 'gone', ref, documentId: 'd1' }])
    expect(ben.client.pendingMoves()).toEqual([])
    expectConverged(harness, [ana, ben])
    expect(sectionOrder(ben.client.documentState('d1')!.doc)).toEqual(['s1', 's3'])
  })

  it('refuses a viewer\'s and a commenter\'s change to the text, and accepts a commenter\'s comment', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ana', 'ana', 'editor')
    const viewer = await join(harness, 'vic', 'vic', 'viewer')
    const commenter = await join(harness, 'cam', 'cam', 'commenter')
    type(viewer, 'd1', 's1', 'V')
    type(commenter, 'd1', 's1', 'C')
    await harness.settle()
    for (const pipe of [viewer, commenter]) {
      expect(sectionText(pipe.client.documentState('d1')!.doc, 's1')).toBe('One')
      expect(pipe.client.droppedSteps('d1')).toBe(1)
    }
    expect(harness.core.currentDocument('d1')!.version).toBe(0)

    const cam = { id: 'cam', name: 'cam' }
    commenter.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:cam:1', properties: { documentId: 'd1', text: 'Tighten this', author: cam } }])
    const refusedTake = commenter.client.changeRecords([{ op: 'create', collection: 'takes', id: 'd1:cam:2', properties: { documentId: 'd1' } }])
    const refusedComment = viewer.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:vic:1', properties: { documentId: 'd1', text: 'Hm', author: { id: 'vic', name: 'vic' } } }])
    const refusedMove = viewer.client.moveSection('d1', 's3', null)
    await harness.settle()
    expect(editor.client.record('comments', 'd1:cam:1')).toEqual({ documentId: 'd1', text: 'Tighten this', author: cam })
    expect(commenter.client.recordIds('takes')).toEqual([])
    expect(viewer.client.recordIds('comments').sort()).toEqual(['c0', 'd1:cam:1'])
    expect(harness.store.clientRef(commenter.client.clientId)).toBe(refusedTake)
    expect(harness.store.clientRef(viewer.client.clientId)).toBe(refusedMove)
    expect(refusedComment).toBeLessThan(refusedMove)
    expectConverged(harness, [editor, viewer, commenter])
  })

  it('takes a commenter\'s suggestions, refuses their plain edit or a suggestion in someone else\'s name, and lets an editor accept (S-17)', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ana', 'ana', 'editor')
    const commenter = await join(harness, 'cam', 'cam', 'commenter')
    const refusals: unknown[] = []
    commenter.client.subscribe((event) => {
      if (event.type === 'refused') refusals.push(event.reason)
    })
    const suggest = (text: string, as: { id: string; name: string }) => {
      const state = commenter.client.documentState('d1')!
      const at = endOfParagraph(state.doc, 's1')
      const raw = state.tr.insertText(text, at)
      commenter.client.dispatch('d1', suggestTransaction(state, raw, as, '2026-10-16T09:00:00.000Z', () => `${as.id}:s${text}`)!)
    }
    suggest(' and two', { id: 'cam', name: 'cam' })
    await harness.settle()
    const onServer = harness.core.currentDocument('d1')!.doc
    expect(sectionText(onServer, 's1')).toBe('One and two')
    expect(pageSuggestions(onServer).map((one) => [one.by, one.added])).toEqual([['cam', ' and two']])
    expect(refusals).toEqual([])

    // A suggestion claiming to be Ana's, and a plain edit: each refused, and put back.
    suggest('!', { id: 'ana', name: 'ana' })
    await harness.settle()
    type(commenter, 'd1', 's1', '?')
    await harness.settle()
    expect(refusals).toEqual(['not-allowed', 'not-allowed'])
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('One and two')

    // The editor accepts it: the words are the document's own.
    const state = editor.client.documentState('d1')!
    editor.client.dispatch('d1', settleSuggestions(state.tr, null, true))
    await harness.settle()
    expect(pageSuggestions(harness.core.currentDocument('d1')!.doc)).toEqual([])
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('One and two')
    expectConverged(harness, [editor, commenter])
  })

  it('lets a commenter change and delete only their own comments, and an editor any (S-6b)', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ana', 'ana', 'editor')
    const commenter = await join(harness, 'cam', 'cam', 'commenter')
    const refusals: unknown[] = []
    commenter.client.subscribe((event) => {
      if (event.type === 'refused') refusals.push(event.reason)
    })
    const ana = { id: 'ana', name: 'ana' }
    const cam = { id: 'cam', name: 'cam' }
    editor.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:ana:1', properties: { documentId: 'd1', body: 'Mine', author: ana } }])
    commenter.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:cam:1', properties: { documentId: 'd1', body: 'Ours', author: cam } }])
    await harness.settle()

    // Someone else's comment, a comment with no author, and a comment claiming someone else:
    // each refused whole, and each shown as it was again.
    commenter.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:ana:1', properties: { state: 'resolved' } }])
    commenter.client.changeRecords([{ op: 'delete', collection: 'comments', id: 'c0' }])
    commenter.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:cam:2', properties: { documentId: 'd1', body: 'Not me', author: ana } }])
    commenter.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:cam:1', properties: { author: ana } }])
    await harness.settle()
    expect(refusals).toEqual(['not-allowed', 'not-allowed', 'not-allowed', 'not-allowed'])
    expect(harness.store.liveRecords().comments).toMatchObject({ 'd1:ana:1': { body: 'Mine' }, c0: { text: 'Check this' }, 'd1:cam:1': { author: cam } })
    expect(harness.store.liveRecords().comments!['d1:ana:1']!.state).toBeUndefined()
    expect(harness.store.liveRecords().comments!['d1:cam:2']).toBeUndefined()

    // Their own: resolved, then deleted. An editor changes and deletes anyone's.
    commenter.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:cam:1', properties: { state: 'resolved' } }])
    await harness.settle()
    expect(harness.store.liveRecords().comments!['d1:cam:1']!.state).toBe('resolved')
    editor.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:cam:1', properties: { state: 'open' } }])
    editor.client.changeRecords([{ op: 'delete', collection: 'comments', id: 'c0' }])
    await harness.settle()
    expect(harness.store.liveRecords().comments!['d1:cam:1']!.state).toBe('open')
    expect(harness.store.liveRecords().comments!.c0).toBeUndefined()
    commenter.client.changeRecords([{ op: 'delete', collection: 'comments', id: 'd1:cam:1' }])
    await harness.settle()
    expect(Object.keys(harness.store.liveRecords().comments ?? {})).toEqual(['d1:ana:1'])
    expect(refusals).toHaveLength(4)
    expectConverged(harness, [editor, commenter])
  })

  it('takes a yes only from the person it names, and lets one given here come back as it was (ADR 0259 point 3)', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ben', 'ben', 'editor')
    const commenter = await join(harness, 'cam', 'cam', 'commenter')
    const refusals: unknown[] = []
    editor.client.subscribe((event) => {
      if (event.type === 'refused') refusals.push(event.reason)
    })
    const yes = (id: string, author: { id: string; name: string }, more: object = {}) => ({
      id,
      documentId: 'd1',
      body: 'Approved',
      author,
      createdAt: '2026-03-04T10:00:00.000Z',
      verdict: { said: 'approved', whole: true, covers: [{ id: 's1', title: '', body: 'One' }] },
      ...more,
    })
    const put = (pipe: Pipe, record: string, properties: Record<string, unknown>) => pipe.client.changeRecords([{ op: 'create', collection: 'comments', id: record, properties }])
    const cam = { id: 'cam', name: 'cam' }

    // In her name before she gave one: refused, and gone from the screen that wrote it.
    put(editor, 'd1:ben:1', yes('y1', cam))
    expect(editor.client.record('comments', 'd1:ben:1')).toBeDefined()
    await harness.settle()
    expect(refusals).toEqual(['not-allowed'])
    expect(editor.client.record('comments', 'd1:ben:1')).toBeUndefined()

    // Hers, under a name of her choosing: kept with her account's.
    put(commenter, 'd1:cam:1', yes('y1', { ...cam, name: 'Tareq' }))
    await harness.settle()
    expect(harness.store.liveRecords().comments!['d1:cam:1']!.author).toEqual(cam)

    // An editor takes it out; Undo brings that one back in a new record, and no other one.
    const hers = editor.client.record('comments', 'd1:cam:1')!
    editor.client.changeRecords([{ op: 'delete', collection: 'comments', id: 'd1:cam:1' }])
    await harness.settle()
    put(editor, 'd1:ben:2', hers)
    put(editor, 'd1:ben:3', { ...hers, createdAt: '2026-03-09T10:00:00.000Z' })
    await harness.settle()
    expect(refusals).toHaveLength(2)
    expect(Object.keys(harness.store.liveRecords().comments!).sort()).toEqual(['c0', 'd1:ben:2'])

    // One from a sent page is in the name typed there.
    const fromSentPage = { id: 'p1', forWhom: '' }
    put(editor, 'd1:ben:4', yes('y4', { id: 'page-p1-reader-Tareq', name: 'Tareq' }, { fromSentPage }))
    put(editor, 'd1:ben:5', yes('y5', cam, { fromSentPage }))
    await harness.settle()
    expect(refusals).toHaveLength(3)
    expect(Object.keys(harness.store.liveRecords().comments!).sort()).toEqual(['c0', 'd1:ben:2', 'd1:ben:4'])
    expectConverged(harness, [editor, commenter])
  })

  it('knows the answers a project was made with, and those words are not kept (ADR 0259 point 3)', async () => {
    const { sql, db } = sqliteProjectSql(DatabaseSync!)
    const harness = new Harness(sql)
    const hers = { id: 'y1', documentId: 'd1', body: 'Approved', author: { id: 'cam', name: 'cam' }, createdAt: '2026-03-04T10:00:00.000Z', verdict: { said: 'approved', whole: true, covers: [{ id: 's1', title: '', body: 'Roasted in Riyadh' }] } }
    const made = seed()
    await harness.core.create(PROJECT, 'owner', { ...made, collections: { ...made.collections, comments: { y1: hers } } })
    const editor = await join(harness, 'ben', 'ben', 'editor')
    editor.client.changeRecords([{ op: 'delete', collection: 'comments', id: 'y1' }])
    await harness.settle()
    expect(JSON.stringify(db.prepare('SELECT * FROM answer').all())).not.toContain('Riyadh')
    editor.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:ben:1', properties: hers }])
    await harness.settle()
    expect(harness.store.liveRecords().comments).toEqual({ 'd1:ben:1': hers })
  })

  it('refuses a new reply on a resolved comment, for a commenter and an editor alike (the remains brief)', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ana', 'ana', 'editor')
    const commenter = await join(harness, 'cam', 'cam', 'commenter')
    const ana = { id: 'ana', name: 'ana' }
    const cam = { id: 'cam', name: 'cam' }
    editor.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:ana:1', properties: { documentId: 'd1', body: 'Mine', author: ana, state: 'resolved' } }])
    await harness.settle()
    expect(harness.store.liveRecords().comments!['d1:ana:1']!.state).toBe('resolved')

    const refusals: unknown[] = []
    commenter.client.subscribe((event) => {
      if (event.type === 'refused') refusals.push(event.reason)
    })
    commenter.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:ana:1', properties: { 'reply:r1': { id: 'r1', body: 'Too late', author: cam } } }])
    editor.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:ana:1', properties: { 'reply:r2': { id: 'r2', body: 'Also too late', author: ana } } }])
    await harness.settle()
    expect(refusals).toEqual(['not-allowed'])
    expect(harness.store.liveRecords().comments!['d1:ana:1']).not.toHaveProperty('reply:r1')
    expect(harness.store.liveRecords().comments!['d1:ana:1']).not.toHaveProperty('reply:r2')

    // Reopening it first is the way in.
    editor.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:ana:1', properties: { state: 'open' } }])
    await harness.settle()
    commenter.client.changeRecords([{ op: 'set', collection: 'comments', id: 'd1:ana:1', properties: { 'reply:r1': { id: 'r1', body: 'Now', author: cam } } }])
    await harness.settle()
    expect(harness.store.liveRecords().comments!['d1:ana:1']).toHaveProperty('reply:r1')
    expectConverged(harness, [editor, commenter])
  })

  it('sends a studio that fell more than 10,000 steps behind the whole document, and one exactly 10,000 behind the steps', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const far = await join(harness, 'far', 'far', 'editor')
    const near = await join(harness, 'near', 'near', 'editor')
    await harness.drop(far) // at version 0
    type(ana, 'd1', 's1', '!')
    await harness.settle()
    await harness.drop(near) // at version 1

    // Ana types 10,000 more characters, each its own step, sent together.
    const state = ana.client.documentState('d1')!
    const tr = state.tr
    for (let i = 0; i < MAX_STEPS_BEHIND; i += 1) tr.insertText('x', tr.doc.content.size - 2)
    ana.client.dispatch('d1', tr)
    await harness.settle()
    expect(harness.core.currentDocument('d1')!.version).toBe(MAX_STEPS_BEHIND + 1)
    expect(harness.store.oldestStep('d1')).toBe(1)

    harness.reopen(far, 'editor')
    harness.reopen(near, 'editor')
    await harness.up(far)
    await harness.up(near)
    const toFar = framesSent(far)
    const toNear = framesSent(near)
    await harness.settle()
    expectConverged(harness, [ana, far, near])
    // `far` was sent the document whole; `near` only the 10,000 steps it missed.
    const farProject = toFar.find((frame) => frame.t === 'project')
    const nearProject = toNear.find((frame) => frame.t === 'project')
    if (farProject?.t !== 'project' || nearProject?.t !== 'project') throw new Error('expected both to be answered')
    expect(farProject.documents.find((entry) => entry.documentId === 'd1')!.doc).not.toBeNull()
    expect(toFar.some((frame) => frame.t === 'steps')).toBe(false)
    expect(nearProject.documents.find((entry) => entry.documentId === 'd1')!.doc).toBeNull()
    const caughtUp = toNear.filter((frame) => frame.t === 'steps')
    expect(caughtUp.map((frame) => frame.t === 'steps' && [frame.version, frame.steps.length])).toEqual([[1, MAX_STEPS_BEHIND]])
    expect(near.client.droppedSteps('d1') + far.client.droppedSteps('d1')).toBe(0)
  })

  it('a studio that drops, misses changes and comes back converges, and reports the steps that could not apply', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    const reports: { dropped: number; before: string | null }[] = []
    ben.client.subscribe((event) => {
      if (event.type === 'document' && event.dropped > 0) reports.push({ dropped: event.dropped, before: event.before && sectionText(event.before, 's2') })
    })
    await harness.drop(ben)

    // Offline, Ben types in s2 and in s1, and changes a record.
    type(ben, 'd1', 's2', 'q')
    type(ben, 'd1', 's2', 'r')
    type(ben, 'd1', 's1', 'k')
    ben.client.changeRecords([{ op: 'set', collection: 'comments', id: 'c0', properties: { text: 'Offline edit' } }])
    // Meanwhile Ana deletes s2 and types in s3.
    deleteSection(ana, 'd1', 's2')
    type(ana, 'd1', 's3', '+')
    await harness.settle()

    harness.reopen(ben, 'editor')
    await harness.settle()
    expectConverged(harness, [ana, ben])
    const doc = ben.client.documentState('d1')!.doc
    expect(sectionOrder(doc)).toEqual(['s1', 's3'])
    expect(sectionText(doc, 's1')).toBe('Onek')
    expect(sectionText(doc, 's3')).toBe('Three+')
    expect(ben.client.droppedSteps('d1')).toBe(2)
    expect(reports).toEqual([{ dropped: 2, before: 'Twoqr' }])
    expect(ana.client.record('comments', 'c0')).toEqual({ documentId: 'd1', text: 'Offline edit' })
  })

  it('never applies a change twice when a studio sends it again after the connection dropped', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    ana.client.changeRecords([{ op: 'set', collection: 'comments', id: 'c0', properties: { text: 'first' } }])
    await harness.up(ana) // the server takes it…
    ana.socket.toClient.length = 0 // …but the confirmation is lost with the connection
    await harness.drop(ana)
    ben.client.changeRecords([{ op: 'set', collection: 'comments', id: 'c0', properties: { text: 'later' } }])
    await harness.settle()
    harness.reopen(ana, 'editor')
    await harness.settle()
    expect(harness.store.liveRecords().comments!.c0).toEqual({ documentId: 'd1', text: 'later' })
    expectConverged(harness, [ana, ben])
  })

  it('forgets a client\'s row once it has not been heard from in a long time (the remains brief)', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    ana.client.changeRecords([{ op: 'set', collection: 'comments', id: 'c0', properties: { text: 'still here' } }])
    await harness.settle()
    expect(harness.store.clientRef(ana.client.clientId)).toBeGreaterThan(0)

    // A long time passes with nothing more heard from this client — well past any real
    // reconnect — and the next periodic write (the history's own cadence) forgets its row.
    harness.now += CLIENT_STALE_MS + 1
    await harness.core.writeHistory()
    expect(harness.store.clientRef(ana.client.clientId)).toBe(0)
  })

  it('writes every accepted change to storage before its confirmation goes out', async () => {
    const { harness, db } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'commenter')
    // Checked at the moment each confirmation is sent. A failed `expect` inside `send` would be
    // swallowed by the server's own tolerance of closed sockets, so problems are collected.
    const checked: string[] = []
    const problems: string[] = []
    for (const pipe of [ana, ben]) {
      pipe.socket.onSend = (text) => {
        const frame = decodeServerFrame(text)
        if (frame?.t === 'steps' && frame.steps.length > 0) {
          const row = db.prepare(`SELECT version FROM document WHERE id = ?`).get(frame.documentId) as { version: number }
          const steps = db.prepare(`SELECT COALESCE(SUM(count), 0) AS n FROM step_batch WHERE document_id = ? AND version >= ? AND version < ?`)
            .get(frame.documentId, frame.version, frame.version + frame.steps.length) as { n: number }
          if (row.version < frame.version + frame.steps.length || steps.n !== frame.steps.length) problems.push(`steps at ${frame.version}`)
          checked.push('steps')
        }
        if (frame?.t === 'records') {
          const change = db.prepare(`SELECT kind, user_id FROM change WHERE seq = ?`).get(frame.seq) as { kind: string; user_id: string } | undefined
          if (change?.kind !== 'records' || change.user_id !== frame.by) problems.push(`records ${frame.seq}`)
          for (const op of frame.ops) {
            const row = db.prepare(`SELECT properties FROM record WHERE collection = ? AND id = ?`).get(op.collection, op.id)
            if (!row) problems.push(`record ${op.id}`)
          }
          checked.push('records')
        }
        if (frame?.t === 'document') {
          if (!harness.store.document(frame.documentId)) problems.push(`document ${frame.documentId}`)
          checked.push('document')
        }
      }
    }
    type(ana, 'd1', 's1', 'a')
    ana.client.moveSection('d1', 's2', null)
    ana.client.addDocument('d3', makeDoc([{ id: 'u1', text: 'New' }]))
    ben.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:ben:1', properties: { documentId: 'd1', text: 'ok', author: { id: 'ben', name: 'ben' } } }])
    await harness.settle()
    expect(problems).toEqual([])
    expect(new Set(checked)).toEqual(new Set(['steps', 'records', 'document']))
    const kinds = (db.prepare(`SELECT kind, user_id FROM change ORDER BY seq`).all() as { kind: string; user_id: string }[]).map((row) => `${row.kind}:${row.user_id}`)
    expect(kinds).toEqual(['create:owner', 'steps:ana', 'move:ana', 'add-document:ana', 'records:ben'])
    expectConverged(harness, [ana, ben])
  })

  it('writes a snapshot of each changed document and of the records to R2 two minutes after the last change', async () => {
    const { harness } = await setup()
    await harness.core.onAlarm() // the project as it was shared
    harness.alarms.at = null
    const first = [...harness.bucket.objects.keys()].sort()
    expect(first).toEqual([
      `${PROJECT}/documents/d1/000000000000.json`,
      `${PROJECT}/documents/d2/000000000000.json`,
      `${PROJECT}/records/000000000001.json`,
    ])

    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    type(ana, 'd1', 's1', 'a')
    ben.client.changeRecords([{ op: 'set', collection: 'comments', id: 'c0', properties: { text: 'x' } }])
    await harness.settle()
    expect(harness.alarms.at).toBe(harness.now + HISTORY_QUIET_MS)
    await harness.drop(ana)
    await harness.drop(ben)
    // Leaving writes nothing: the history keeps its own time.
    expect(harness.bucket.objects.size).toBe(3)
    await harness.historyDue()
    const written = [...harness.bucket.objects.keys()].filter((key) => !first.includes(key)).sort()
    expect(written).toEqual([`${PROJECT}/documents/d1/000000000001.json`, `${PROJECT}/records/000000000003.json`])
    const snapshot = JSON.parse(harness.bucket.objects.get(`${PROJECT}/documents/d1/000000000001.json`)!.body)
    expect(snapshot).toMatchObject({ projectId: PROJECT, documentId: 'd1', version: 1 })
    expect(sectionText(canvasSchema.nodeFromJSON(snapshot.doc), 's1')).toBe('Onea')
    // Nothing changed since: another write adds nothing.
    await harness.core.writeHistory()
    expect(harness.bucket.objects.size).toBe(5)
  })

  // Notion's rule, which the version history record follows (ADR 0236 S-14): a version every
  // ten minutes while someone keeps changing the project, and one two minutes after the last
  // change. Each change moves the time on; an alarm set for an earlier time waits again.
  it('keeps a version two minutes after the last change, and every ten minutes while changes go on', async () => {
    const { harness } = await setup()
    await harness.core.onAlarm() // the project as it was shared
    harness.alarms.at = null
    const versions = () => harness.core.listHistory('d1', null, 50, null)!.versions.length
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const start = harness.now
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    expect(harness.alarms.at).toBe(start + HISTORY_QUIET_MS)
    // A change a minute later moves the time on; the alarm set for the first waits again.
    harness.now = start + 60_000
    type(ana, 'd1', 's1', 'b')
    await harness.settle()
    harness.now = start + HISTORY_QUIET_MS
    harness.alarms.at = null
    await harness.core.onAlarm()
    expect(versions()).toBe(1)
    expect(harness.alarms.at).toBe(start + 60_000 + HISTORY_QUIET_MS)
    harness.now = start + 60_000 + HISTORY_QUIET_MS
    harness.alarms.at = null
    await harness.core.onAlarm()
    expect(versions()).toBe(2)

    // A change every minute for twelve minutes: a version at ten, counted from the first.
    const run = harness.now
    for (let minute = 0; minute < 12; minute += 1) {
      harness.now = run + minute * 60_000
      type(ana, 'd1', 's1', 'c')
      await harness.settle()
      if (harness.alarms.at !== null && harness.alarms.at <= harness.now) {
        harness.alarms.at = null
        await harness.core.onAlarm()
      }
    }
    expect(versions()).toBe(3)
    expect(harness.core.listHistory('d1', null, 50, null)!.versions[0]!.at).toBe(run + HISTORY_EVERY_MS)
    // And the last of them two minutes after the run stops.
    await harness.historyDue()
    expect(versions()).toBe(4)
  })

  it('stores the history\'s time once a version, not once a change (the cost addendum of 2026-10-16)', async () => {
    const { harness } = await setup()
    await harness.core.onAlarm() // the project as it was shared
    harness.alarms.at = null
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const setMeta = harness.store.setMeta.bind(harness.store)
    let dueWrites = 0
    harness.store.setMeta = (key: string, value: string) => {
      if (key === 'history_due') dueWrites += 1
      setMeta(key, value)
    }
    const start = harness.now
    for (let i = 0; i < 5; i += 1) {
      harness.now = start + i * 10_000
      type(ana, 'd1', 's1', 'x')
      await harness.settle()
    }
    expect(dueWrites).toBe(1)
    // The alarm, at the first change's two minutes, moves itself to the last change's, once.
    harness.now = start + HISTORY_QUIET_MS
    harness.alarms.at = null
    await harness.core.onAlarm()
    expect(dueWrites).toBe(2)
    expect(harness.alarms.at).toBe(start + 40_000 + HISTORY_QUIET_MS)
    expect(harness.core.listHistory('d1', null, 50, null)!.versions.length).toBe(1)
  })

  // G-3 (ADR 0240 §2): the alarm's failure is one line in Workers Logs before it is thrown on
  // for the platform to retry, with the project's id and the error's name, never its message.
  it('logs the alarm\'s history failure, with the project and never the error\'s message, then throws it on', async () => {
    const { harness } = await setup()
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      harness.bucket.failing = true
      await expect(harness.core.onAlarm()).rejects.toThrow('R2 is down')
      expect(log).toHaveBeenCalledWith({ failure: 'history-snapshot', projectId: PROJECT, name: 'Error', code: null })
      expect(loggedText(log.mock.calls)).not.toContain('R2 is down')
    } finally {
      harness.bucket.failing = false
      log.mockRestore()
    }
  })

  it('carries on after the object is thrown away between two messages, as hibernation does', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    harness.rebuildCore()
    type(ben, 'd1', 's1', 'b')
    ben.client.moveSection('d1', 's1', null)
    harness.rebuildCore()
    await harness.settle()
    expectConverged(harness, [ana, ben])
    expect(sectionText(ana.client.documentState('d1')!.doc, 's1')).toBe('Oneab')
    expect(sectionOrder(ana.client.documentState('d1')!.doc)).toEqual(['s2', 's3', 's1'])
    expect(ana.client.people().map((person) => person.color).sort()).toEqual([1, 2])
  })

  it('refuses a client id that is not the signed-in person\'s own', async () => {
    const { harness } = await setup()
    const pipe = harness.open('eve', 'eve', 'editor', new SharedProjectClient({ clientId: 'ana:stolen' }))
    await harness.up(pipe)
    expect(framesSent(pipe)).toEqual([{ t: 'refused', reason: 'bad-frame' }])
    expect(pipe.socket.open).toBe(false)
  })

  it('refuses anything before a join, and a frame it cannot read', async () => {
    const { harness } = await setup()
    const pipe = harness.open('ana', 'ana', 'editor')
    pipe.toServer = ['{"t":"records","ref":1,"ops":[{"op":"delete","collection":"comments","id":"c0"}]}']
    await harness.up(pipe)
    expect(framesSent(pipe)).toEqual([{ t: 'refused', reason: 'bad-frame' }])
    expect(pipe.socket.open).toBe(false)
    expect(harness.store.liveRecords().comments).toBeDefined()
  })

  it('answers a join on a project never created with no-project', async () => {
    const { sql } = sqliteProjectSql(DatabaseSync!)
    const harness = new Harness(sql)
    const pipe = harness.open('ana', 'ana', 'editor')
    await harness.up(pipe)
    expect(framesSent(pipe)).toEqual([{ t: 'refused', reason: 'no-project' }])
  })
})

describe('moveSteps', () => {
  it('moves a section before another, to the end, and does nothing when it is already there', () => {
    const doc = makeDoc([{ id: 's1', text: 'One' }, { id: 's2', text: 'Two' }, { id: 's3', text: 'Three' }])
    expect(sectionOrder(moveSteps(doc, 's3', 's1')!.doc)).toEqual(['s3', 's1', 's2'])
    expect(sectionOrder(moveSteps(doc, 's1', null)!.doc)).toEqual(['s2', 's3', 's1'])
    expect(moveSteps(doc, 's1', 's2')!.steps).toEqual([])
    expect(moveSteps(doc, 's3', null)!.steps).toEqual([])
    expect(moveSteps(doc, 'gone', 's1')).toBeNull()
    expect(moveSteps(doc, 's1', 'gone')).toBeNull()
  })
})

describe('readProjectSeed', () => {
  it('refuses a project with a document that is not a manuscript, a collection that is not one, or an extra field', () => {
    const base = { name: 'P', documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: '' }]).toJSON() }], collections: {} }
    expect(readProjectSeed(base).ok).toBe(true)
    expect(readProjectSeed({ ...base, extra: 1 })).toEqual({ ok: false, reason: 'bad-frame' })
    expect(readProjectSeed({ ...base, name: ' ' })).toEqual({ ok: false, reason: 'bad-frame' })
    expect(readProjectSeed({ ...base, documents: [{ documentId: 'd1', doc: { type: 'doc', content: [] } }] })).toEqual({ ok: false, reason: 'bad-frame' })
    expect(readProjectSeed({ ...base, documents: [...base.documents, ...base.documents] })).toEqual({ ok: false, reason: 'bad-frame' })
    expect(readProjectSeed({ ...base, collections: { secrets: { x: {} } } })).toEqual({ ok: false, reason: 'bad-frame' })
    expect(readProjectSeed({ ...base, collections: { materials: { m1: { text: 'x'.repeat(2_000_000) } } } })).toEqual({ ok: false, reason: 'too-large' })
  })

  // ACCT-1 (ADR 0248 point 4): a project moving to the account brings everything it has.
  it("reads when a project in the browser's Trash went there, and refuses a time that is not one", () => {
    const base = { name: 'P', documents: [{ documentId: 'd1', doc: makeDoc([{ id: 's1', text: '' }]).toJSON() }], collections: {} }
    const read = readProjectSeed({ ...base, trashedAt: '2026-09-01T10:00:00.000Z' })
    expect(read.ok && read.seed.trashedAt).toBe(Date.parse('2026-09-01T10:00:00.000Z'))
    const none = readProjectSeed(base)
    expect(none.ok && none.seed.trashedAt).toBeNull()
    expect(readProjectSeed({ ...base, trashedAt: 'last week' })).toEqual({ ok: false, reason: 'bad-frame' })
    expect(readProjectSeed({ ...base, trashedAt: Date.parse('2026-09-01T10:00:00.000Z') })).toEqual({ ok: false, reason: 'bad-frame' })
  })

  it('takes a document with no place in the project, and no more saved versions of a document than the cap', () => {
    const doc = (id: string) => ({ documentId: id, doc: makeDoc([{ id: `${id}s`, text: id }]).toJSON() })
    const versions = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, index) => [`d1:v${index}`, { id: `v${index}`, documentId: 'd1', createdAt: '2026-09-01T10:00:00.000Z' }]))
    const deleted = {
      name: 'P',
      documents: [doc('d1'), doc('d2')],
      collections: { projectDocuments: { d1: { order: 'a0' } }, document: { d2: { deletedAt: '2026-09-01T10:00:00.000Z' } }, versions: versions(LIMITS_ON_USE.versionsBroughtPerDocument) },
    }
    expect(readProjectSeed(deleted).ok).toBe(true)
    expect(readProjectSeed({ ...deleted, collections: { ...deleted.collections, versions: versions(LIMITS_ON_USE.versionsBroughtPerDocument + 1) } })).toEqual({ ok: false, reason: 'bad-frame' })
  })
})

describe.skipIf(!DatabaseSync)("the project whole, for its owner's account export (ACCT-1)", () => {
  it('gives every manuscript as it is now and every record, and nothing from an empty object', async () => {
    const { harness } = await setup()
    const owner = await join(harness, 'owner', 'owner', 'owner')
    type(owner, 'd1', 's1', ' more')
    await harness.settle()
    const content = harness.core.exportContent()!
    expect(content.documents.map((each) => each.documentId)).toEqual(['d1', 'd2'])
    expect(content.documents[0]!.doc).toEqual(harness.core.currentDocument('d1')!.doc.toJSON())
    expect(sectionText(canvasSchema.nodeFromJSON(content.documents[0]!.doc), 's1')).toBe('One more')
    expect(content.collections).toEqual(harness.store.liveRecords())
    expect(content.collections.comments).toEqual({ c0: { documentId: 'd1', text: 'Check this' } })

    const { sql } = sqliteProjectSql(DatabaseSync!)
    expect(new Harness(sql).core.exportContent()).toBeNull()
  })
})

describe.skipIf(!DatabaseSync)('the project server, told its access changed (S-5)', () => {
  it('closes out a person removed, tells a person whose role changed, and holds them to it', async () => {
    const { harness } = await setup()
    const owner = await join(harness, 'owner', 'owner', 'owner')
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const ben = await join(harness, 'ben', 'ben', 'viewer')

    harness.core.updateAccess({ requestsWaiting: 0, generalAccess: 'off', members: { owner: 'owner', ana: 'commenter' } })
    expect(ben.socket.open).toBe(false)
    expect(ben.socket.closeCode).toBe(ACCESS_ENDED_CLOSE_CODE)
    expect(owner.socket.open).toBe(true)
    await harness.settle()
    expect(ana.client.role()).toBe('commenter')
    expect(owner.client.role()).toBe('owner')
    expect(owner.client.people().map((person) => person.userId).sort()).toEqual(['ana', 'owner'])

    // Her typing is now refused as a commenter's, and the text stays as it was.
    type(ana, 'd1', 's1', 'x')
    await harness.settle()
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('One')
    expect(sectionText(ana.client.documentState('d1')!.doc, 's1')).toBe('One')
  })

  it('closes out a person who came in by the link when the link is turned off, and gives the link\'s role to the others', async () => {
    const { harness } = await setup()
    await join(harness, 'owner', 'owner', 'owner')
    const guest = await join(harness, 'guest', 'guest', 'viewer')
    const member = await join(harness, 'cy', 'cy', 'viewer')

    harness.core.updateAccess({ requestsWaiting: 0, generalAccess: 'commenter', members: { owner: 'owner', cy: 'viewer' } })
    await harness.settle()
    expect(guest.client.role()).toBe('commenter')
    expect(member.client.role()).toBe('commenter')

    harness.core.updateAccess({ requestsWaiting: 0, generalAccess: 'off', members: { owner: 'owner', cy: 'viewer' } })
    await harness.settle()
    expect(guest.socket.closeCode).toBe(ACCESS_ENDED_CLOSE_CODE)
    expect(member.client.role()).toBe('viewer')
  })

  it('tells only those who may share how many requests wait, on joining and when it changes (S-16)', async () => {
    const { harness } = await setup()
    const heard = new Map<string, number[]>()
    const listen = (pipe: Pipe) => {
      heard.set(pipe.name, [])
      pipe.client.subscribe((event) => {
        if (event.type === 'requests') heard.get(pipe.name)!.push(event.waiting)
      })
    }
    const owner = harness.open('owner', 'owner', 'owner', undefined, { requestsWaiting: 2 })
    const ana = harness.open('ana', 'ana', 'editor', undefined, { requestsWaiting: 2 })
    const cy = harness.open('cy', 'cy', 'commenter', undefined, { requestsWaiting: 2 })
    const old = harness.open('old', 'old', 'editor', undefined, { requestsWaiting: 2, protocol: 3 })
    for (const pipe of [owner, ana, cy, old]) listen(pipe)
    await harness.settle()
    expect(heard.get('owner')).toEqual([2])
    expect(heard.get('ana')).toEqual([2])
    expect(heard.get('cy')).toEqual([])
    expect(heard.get('old')).toEqual([])

    harness.core.updateAccess({ requestsWaiting: 1, generalAccess: 'off', members: { owner: 'owner', ana: 'editor', cy: 'commenter', old: 'editor' } })
    await harness.settle()
    expect(heard.get('owner')).toEqual([2, 1])
    expect(heard.get('ana')).toEqual([2, 1])
    expect(heard.get('cy')).toEqual([])
  })

  it("shows a member's picture and an away person faded to the others, never a visitor's picture (S-16)", async () => {
    const { harness } = await setup()
    const picture = 'https://lh3.googleusercontent.com/a/ana=s96-c'
    const ana = harness.open('ana', 'ana', 'editor', undefined, { picture })
    const guest = harness.open('guest', 'guest', 'viewer', undefined, { picture, standing: 'link' })
    const ben = harness.open('ben', 'ben', 'editor')
    await harness.settle()
    ana.client.setAway(true)
    await harness.settle()
    const seen = ben.client.people()
    expect(seen.find((person) => person.userId === 'ana')).toMatchObject({ picture, away: true })
    expect(seen.find((person) => person.userId === 'guest')).toMatchObject({ picture: null, away: false })
    ana.client.setAway(false)
    await harness.settle()
    expect(ben.client.people().find((person) => person.userId === 'ana')).toMatchObject({ away: false })
    void guest
  })

  it('reads the access list strictly', () => {
    expect(readProjectAccess({ generalAccess: 'off', members: { a: 'owner' }, requestsWaiting: 2 })).toEqual({ generalAccess: 'off', members: { a: 'owner' }, requestsWaiting: 2 })
    expect(readProjectAccess({ generalAccess: 'owner', members: {}, requestsWaiting: 0 })).toBeNull()
    expect(readProjectAccess({ generalAccess: 'off', members: { a: 'admin' }, requestsWaiting: 0 })).toBeNull()
    expect(readProjectAccess({ generalAccess: 'off', members: {}, requestsWaiting: 0, extra: 1 })).toBeNull()
    expect(readProjectAccess({ generalAccess: 'off', members: [], requestsWaiting: 0 })).toBeNull()
    expect(readProjectAccess({ generalAccess: 'off', members: {} })).toBeNull()
    expect(readProjectAccess({ generalAccess: 'off', members: {}, requestsWaiting: -1 })).toBeNull()
  })

  it('tells the list of projects the project\'s new name when its own title changes, and only then (S-12)', async () => {
    const { harness } = await setup()
    const editor = await join(harness, 'ed', 'ed', 'editor')
    editor.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:ed:1', properties: { documentId: 'd1', text: 'Mine' } }])
    await harness.settle()
    expect(harness.renamed).toEqual([])
    editor.client.changeRecords([{ op: 'set', collection: 'project', id: PROJECT, properties: { title: '  Episode 13 ' } }])
    await harness.settle()
    expect(harness.renamed).toEqual([{ projectId: PROJECT, name: 'Episode 13' }])
    // The same title again changes nothing, so nothing is told.
    editor.client.changeRecords([{ op: 'set', collection: 'project', id: PROJECT, properties: { title: '  Episode 13 ' } }])
    await harness.settle()
    expect(harness.renamed).toHaveLength(1)
  })

  it('tells the list of projects when history is written, and not when nothing changed', async () => {
    const { harness } = await setup()
    await harness.core.writeHistory()
    expect(harness.touched).toEqual([{ projectId: PROJECT, at: harness.now, bytes: expect.any(Number) }])
    await harness.core.writeHistory()
    expect(harness.touched).toHaveLength(1)
  })
})

describe.skipIf(!DatabaseSync)('the project leaving the server (S-8)', () => {
  it('closes everyone out, and deletes the project\'s history in R2 and everything in its storage', async () => {
    const { harness, db } = await setup()
    await harness.core.onAlarm() // the project as it was shared, in R2
    const owner = await join(harness, 'owner', 'owner', 'owner')
    const ana = await join(harness, 'ana', 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    await harness.core.writeHistory()
    // Another project's history in the same bucket, which stays.
    await harness.bucket.put('project-2/records/000000000001.json', '{}', {})
    harness.bucket.pageSize = 2 // R2 pages its list: every page is deleted
    expect(harness.bucket.objects.size).toBeGreaterThan(3)
    expect(harness.alarms.at).not.toBeNull()

    await harness.core.purge()
    for (const pipe of [owner, ana]) {
      expect(pipe.socket.open).toBe(false)
      expect(pipe.socket.closeCode).toBe(ACCESS_ENDED_CLOSE_CODE)
    }
    expect([...harness.bucket.objects.keys()]).toEqual(['project-2/records/000000000001.json'])
    for (const table of ['meta', 'document', 'step_batch', 'record', 'change', 'client', 'history']) {
      expect((db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get() as { n: number }).n, table).toBe(0)
    }
    expect(harness.alarms.at).toBeNull()

    // A socket's close arriving after it writes nothing and arms nothing.
    await harness.core.onClose(ana.socket)
    expect(harness.alarms.at).toBeNull()
    expect(harness.bucket.objects.size).toBe(1)
  })

  it('keeps its storage when R2 cannot be reached, so asking again finishes it', async () => {
    const { harness, db } = await setup()
    await harness.core.onAlarm()
    harness.bucket.failing = true
    await expect(harness.core.purge()).rejects.toThrow()
    expect((db.prepare(`SELECT COUNT(*) AS n FROM document`).get() as { n: number }).n).toBe(2)
    harness.bucket.failing = false
    await harness.core.purge()
    expect(harness.bucket.objects.size).toBe(0)
    expect((db.prepare(`SELECT COUNT(*) AS n FROM document`).get() as { n: number }).n).toBe(0)
  })

  /**
   * MB-3's files go with the project (ADR 0254, the blindspots pass of 2026-10-09): the bucket
   * held them under the project's id after the project, and the account, were gone, counted and
   * billed, and the privacy page's "Deleting it forever deletes the server's copy for everyone"
   * was not true of them.
   */
  it("deletes the project's materials' files in R2, every page of them, and leaves another project's", async () => {
    const { harness, db } = await setup()
    await harness.core.onAlarm()
    for (const key of ['f-1', 'f-2', 'f-3']) expect(await harness.core.putFile(key, new Uint8Array([1, 2, 3]).buffer, 'image/png')).toBe('ok')
    await harness.fileBucket.put('project-2/f-9', new Uint8Array([9]).buffer, 'image/png')
    harness.fileBucket.pageSize = 2 // R2 pages its list: every page is deleted
    expect(harness.fileBucket.objects.size).toBe(4)
    expect(harness.core.bytesHeld()).toBeGreaterThan(0)

    await harness.core.purge()
    expect([...harness.fileBucket.objects.keys()]).toEqual(['project-2/f-9'])
    expect((db.prepare(`SELECT COUNT(*) AS n FROM meta`).get() as { n: number }).n).toBe(0)
  })

  it('keeps its storage when the files bucket cannot be reached, so asking again finishes the files too', async () => {
    const { harness, db } = await setup()
    await harness.core.onAlarm()
    expect(await harness.core.putFile('f-1', new Uint8Array([1]).buffer, 'image/png')).toBe('ok')
    harness.fileBucket.failing = true
    await expect(harness.core.purge()).rejects.toThrow()
    expect((db.prepare(`SELECT COUNT(*) AS n FROM document`).get() as { n: number }).n).toBe(2)
    harness.fileBucket.failing = false
    await harness.core.purge()
    expect(harness.fileBucket.objects.size).toBe(0)
    expect((db.prepare(`SELECT COUNT(*) AS n FROM document`).get() as { n: number }).n).toBe(0)
  })
})

/**
 * A version on what is stored (G-1; ADR 0240 §1, D-1). The canvas schema is at version 1, so a
 * raised one is the test's own: version 2 writes every paragraph right to left, a change a
 * reader can see, over the real canvas schema.
 */
describe.skipIf(!DatabaseSync)('the project server keeps the schema version of what it stores (G-1)', () => {
  function versionTwo() {
    const froms: number[] = []
    // The version after the schema's own: the real chain up to it, then this test's change.
    const next = CANVAS_SCHEMA_VERSION + 1
    const upgrades: Record<number, CanvasUpgrade> = {
      2: {},
      3: {},
      [next]: { node: (json) => (json.type === 'paragraph' ? { ...json, attrs: { ...(json.attrs as object), dir: 'rtl' } } : json) },
    }
    const canvas = {
      version: next,
      upgrade: (json: unknown, from: number) => {
        froms.push(from)
        return upgradeCanvasJSONThrough(json, from, next, upgrades)
      },
    }
    return { canvas, froms, next }
  }

  /** Each paragraph's direction in a manuscript, in order. */
  function directions(json: unknown): string[] {
    const out: string[] = []
    canvasSchema.nodeFromJSON(json).descendants((node) => {
      if (node.type.name === 'paragraph') out.push(String(node.attrs.dir))
      return true
    })
    return out
  }

  it('writes the version it stores in when the project is created, and into each snapshot', async () => {
    const { harness } = await setup()
    expect(harness.store.meta('schema_version')).toBe(String(CANVAS_SCHEMA_VERSION))
    await harness.core.onAlarm()
    expect(harness.bucket.objects.size).toBe(3)
    for (const [key, { body, customMetadata }] of harness.bucket.objects) {
      expect(JSON.parse(body), key).toMatchObject({ schemaVersion: CANVAS_SCHEMA_VERSION })
      expect(customMetadata.schemaVersion, key).toBe(String(CANVAS_SCHEMA_VERSION))
    }
  })

  it('reads a snapshot written before G-1 as version 1, for a version shown and one restored', async () => {
    const { harness } = await setup()
    await harness.core.onAlarm()
    const key = `${PROJECT}/documents/d1/000000000000.json`
    const stored = harness.bucket.objects.get(key)!
    const { schemaVersion: _written, ...older } = JSON.parse(stored.body) as Record<string, unknown>
    harness.bucket.objects.set(key, { ...stored, body: JSON.stringify(older) })

    const { canvas, froms } = versionTwo()
    harness.withCanvas(canvas)
    const [first] = harness.core.listHistory('d1', null, 50, null)!.versions
    const reading = (await harness.core.historyVersion('d1', first!.id, null))!
    expect(froms).toContain(1)
    expect(directions(reading.doc)).toEqual(['rtl', 'rtl', 'rtl'])

    const outcome = await harness.core.restoreVersion('d1', first!.id, { userId: 'owner', role: 'owner', only: null, until: null }, 'Restored')
    expect(outcome.ok).toBe(true)
    expect(directions(harness.core.currentDocument('d1')!.doc.toJSON())).toEqual(['rtl', 'rtl', 'rtl'])
  })

  it('writes a project stored at an older version again at the new one on its first read, its step log emptied', async () => {
    const { harness } = await setup()
    // Ben holds the project at version 0 and goes; Ana types three steps and goes.
    const ben = await join(harness, 'ben', 'ben', 'editor')
    await harness.drop(ben)
    const ana = await join(harness, 'ana', 'ana', 'editor')
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    type(ana, 'd1', 's1', 'b')
    await harness.settle()
    type(ana, 'd1', 's1', 'c')
    await harness.settle()
    await harness.drop(ana)
    expect(harness.store.stepsFrom('d1', 0).length).toBeGreaterThan(0)

    // A schema at version 2 is deployed, the server first: the next object reads everything
    // through its upgrade. Ben's studio is the new one too, opened from his device's copy, which
    // it upgrades the same way as it reads it.
    const { canvas, froms, next } = versionTwo()
    harness.withCanvas(canvas)
    const copy = ben.client.snapshot()!
    expect(copy.schemaVersion).toBe(CANVAS_SCHEMA_VERSION)
    const studio = new SharedProjectClient({ clientId: newClientId('ben'), versioning: canvas })
    studio.restore(JSON.parse(JSON.stringify(copy)) as typeof copy)
    const benAgain = harness.open('ben', 'ben', 'editor', studio)
    await harness.settle()
    expect(benAgain.client.status()).toBe('live')
    expect(froms.length).toBeGreaterThan(0)
    expect([...new Set(froms)]).toEqual([CANVAS_SCHEMA_VERSION])
    expect(harness.store.meta('schema_version')).toBe(String(next))
    for (const documentId of ['d1', 'd2']) {
      const row = harness.store.document(documentId)!
      expect(row.checkpoint_version, documentId).toBe(row.version)
      expect(harness.store.stepsFrom(documentId, 0), documentId).toEqual([])
      expect(directions(JSON.parse(row.checkpoint)).every((dir) => dir === 'rtl'), documentId).toBe(true)
    }
    // Ben was behind on d1 and there are no steps to catch him up with: he has it whole. He held
    // d2 at its version, and his copy's upgrade is the server's own, so the two are the same.
    expect(sectionText(benAgain.client.documentState('d1')!.doc, 's1')).toBe('Oneabc')
    expect(directions(benAgain.client.documentState('d1')!.doc.toJSON())).toEqual(['rtl', 'rtl', 'rtl'])
    expectConverged(harness, [benAgain])

    // Once written, nothing is upgraded again: the next object reads the new version as it is.
    froms.length = 0
    harness.rebuildCore()
    harness.core.currentDocument('d1')
    expect(froms.length).toBeGreaterThan(0)
    expect(froms.every((from) => from === next)).toBe(true)
  })

  it('will not read what a newer schema stored', async () => {
    const { harness } = await setup()
    harness.store.setMeta('schema_version', String(CANVAS_SCHEMA_VERSION + 1))
    harness.rebuildCore()
    expect(() => harness.core.currentDocument('d1')).toThrow(/newer/)
  })
})

describe.skipIf(!DatabaseSync)('what the project server keeps (COST-1; ADR 0249 points 2, 5 and 6)', () => {
  /** A studio that sends its typing when told to (`sendNow`), as a batch does when it is due. */
  function batching(userId: string): SharedProjectClient {
    return new SharedProjectClient({ clientId: `${userId}:batch`, sendEvery: { alone: 1e9, together: 1e9 } })
  }

  it('keeps a batch as one row of the step log, and of its change only who and when', async () => {
    const { harness, db } = await setup()
    const ana = harness.open('ana', 'ana', 'editor', batching('ana'))
    await harness.settle()
    for (const char of 'abcde') type(ana, 'd1', 's1', char)
    ana.client.sendNow()
    await harness.settle()
    expect(db.prepare(`SELECT version, count, client_id FROM step_batch WHERE document_id = 'd1'`).all()).toEqual([{ version: 0, count: 5, client_id: 'ana:batch' }])
    expect(db.prepare(`SELECT kind, user_id, body FROM change WHERE kind = 'steps'`).all()).toEqual([{ kind: 'steps', user_id: 'ana', body: 'null' }])
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('Oneabcde')
    // Read back out of its batch, step by step: a studio that joins at any of its versions
    // is sent the steps it lacks.
    expect(harness.store.stepsFrom('d1', 3).map((row) => row.version)).toEqual([3, 4])
  })

  it('writes the rows of one keystroke for a batch of five', async () => {
    const { harness, db } = await setup()
    const written = () => Number((db.prepare('SELECT total_changes() AS n').get() as { n: number }).n)
    const one = await join(harness, 'ana', 'ana', 'editor')
    const five = harness.open('ben', 'ben', 'editor', batching('ben'))
    await harness.settle()
    // Each person's first change also writes the one row that remembers them (`first_change`).
    type(one, 'd1', 's1', '.')
    type(five, 'd1', 's2', '.')
    five.client.sendNow()
    await harness.settle()

    let at = written()
    for (const char of 'abcde') {
      type(one, 'd1', 's1', char)
      await harness.settle()
    }
    const alone = written() - at
    at = written()
    for (const char of 'abcde') type(five, 'd1', 's2', char)
    five.client.sendNow()
    await harness.settle()
    const batched = written() - at
    expect(batched * 5).toBe(alone)
    expectConverged(harness, [one, five])
  })

  it('reads a step log written before COST-1, each step a batch of one, and lets the old table go', async () => {
    const { sql, db } = sqliteProjectSql(DatabaseSync!)
    const harness = new Harness(sql)
    await harness.core.create(PROJECT, 'owner', seed())
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const behind = await join(harness, 'ben', 'ben', 'editor')
    await harness.drop(behind) // at version 0
    for (const char of 'abc') {
      type(ana, 'd1', 's1', char)
      await harness.settle()
    }
    // The storage as an object kept it before COST-1: a row a step, in `step`.
    db.exec(`CREATE TABLE step (document_id TEXT NOT NULL, version INTEGER NOT NULL, step TEXT NOT NULL, client_id TEXT NOT NULL, PRIMARY KEY (document_id, version))`)
    for (const row of db.prepare(`SELECT document_id, version, steps, client_id FROM step_batch`).all() as { document_id: string; version: number; steps: string; client_id: string }[]) {
      ;(JSON.parse(row.steps) as unknown[]).forEach((step, index) => {
        db.prepare(`INSERT INTO step (document_id, version, step, client_id) VALUES (?, ?, ?, ?)`).run(row.document_id, row.version + index, JSON.stringify(step), row.client_id)
      })
    }
    db.exec('DELETE FROM step_batch')

    // The object wakes over it.
    const woken = new Harness(sql)
    expect(db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'step'`).all()).toEqual([])
    expect(db.prepare(`SELECT version, count FROM step_batch WHERE document_id = 'd1' ORDER BY version`).all()).toEqual([
      { version: 0, count: 1 },
      { version: 1, count: 1 },
      { version: 2, count: 1 },
    ])
    expect(sectionText(woken.core.currentDocument('d1')!.doc, 's1')).toBe('Oneabc')
    // A studio three steps behind is sent the three steps, not the document whole.
    const back = woken.open('ben', 'ben', 'editor', behind.client)
    await woken.up(back)
    expect(framesSent(back).filter((frame) => frame.t === 'steps').map((frame) => frame.t === 'steps' && [frame.version, frame.steps.length])).toEqual([[0, 3]])
    await woken.settle()
    expect(sectionText(back.client.documentState('d1')!.doc, 's1')).toBe('Oneabc')
  })

  it('writes the records to the history again only when a record other than a change time changed', async () => {
    const { harness } = await setup()
    const ana = await join(harness, 'ana', 'ana', 'editor')
    const recordSnapshots = () => [...harness.bucket.objects.keys()].filter((key) => key.includes('/records/'))
    type(ana, 'd1', 's1', 'a')
    await harness.settle()
    await harness.core.writeHistory()
    const first = recordSnapshots()
    expect(first).toHaveLength(1)

    // Typing and its change time: a new version of the text, the records as they were.
    type(ana, 'd1', 's1', 'b')
    ana.client.changeRecords([{ op: 'set', collection: 'document', id: 'd1', properties: { updatedAt: '2026-09-27T10:00:00.000Z' } }])
    await harness.settle()
    harness.now += 1000
    await harness.core.writeHistory()
    expect(recordSnapshots()).toEqual(first)

    // A comment is a record of the person's own: the records go again.
    ana.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:ana:c9', properties: { documentId: 'd1', text: 'Look', author: { id: 'ana', name: 'ana' } } }])
    await harness.settle()
    harness.now += 1000
    await harness.core.writeHistory()
    expect(recordSnapshots()).toHaveLength(2)
  })
})

describe.skipIf(!DatabaseSync)('someone in the project by its link alone (S-13)', () => {
  /** Opens a studio for someone who came in by the link, and runs it until it has joined. */
  async function visit(harness: Harness, userId: string, role: 'editor' | 'commenter' | 'viewer', standing: 'link' | 'signed-out', protocol?: number): Promise<Pipe> {
    const pipe = harness.open(standing === 'signed-out' ? '' : userId, userId, role, undefined, { standing, ...(protocol === undefined ? {} : { protocol }) })
    await harness.settle()
    expect(pipe.client.status()).toBe('live')
    return pipe
  }

  it('shows each as an anonymous animal, a different one while one is free, and never their name', async () => {
    const { harness } = await setup()
    const owner = await join(harness, 'Mona', 'owner', 'owner')
    await visit(harness, 'visitor-a', 'viewer', 'signed-out')
    await visit(harness, 'sam', 'editor', 'link')
    await harness.settle()
    expect(owner.client.people().map((person) => [person.userId, person.name, person.animal])).toEqual([
      ['owner', 'Mona', null],
      ['visitor-a', 'Anonymous Panda', 'panda'],
      ['sam', 'Anonymous Rabbit', 'rabbit'],
    ])
  })

  it('sends a studio on protocol 2 each person without the animal, its name already the animal', async () => {
    const { harness } = await setup()
    const old = harness.open('Mona', 'owner', 'owner', undefined, { protocol: 2 })
    const sent: string[] = []
    old.socket.onSend = (text) => sent.push(text)
    await harness.settle()
    await visit(harness, 'visitor-a', 'viewer', 'signed-out')
    const people = sent.map((text) => JSON.parse(text) as { t: string; people?: Record<string, unknown>[] }).filter((frame) => frame.t === 'presence').at(-1)?.people
    expect(people?.map((person) => 'animal' in person)).toEqual([false, false])
    expect(people?.map((person) => person.name)).toEqual(['Mona', 'Anonymous Panda'])
  })

  it('lets someone without an account edit at an editor link, and never comment at any link', async () => {
    const { harness } = await setup()
    const owner = await join(harness, 'Mona', 'owner', 'owner')
    const editor = await visit(harness, 'visitor-e', 'editor', 'signed-out')
    const commenter = await visit(harness, 'visitor-c', 'commenter', 'signed-out')
    type(editor, 'd1', 's1', 'x')
    editor.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:visitor-e:1', properties: { documentId: 'd1', text: 'Hm', author: { id: 'visitor-e', name: '' } } }])
    commenter.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:visitor-c:1', properties: { documentId: 'd1', text: 'Hm', author: { id: 'visitor-c', name: '' } } }])
    editor.client.changeRecords([{ op: 'set', collection: 'comments', id: 'c0', properties: { text: 'changed' } }])
    await harness.settle()
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('Onex')
    expect(owner.client.recordIds('comments')).toEqual(['c0'])
    expect(owner.client.record('comments', 'c0')).toEqual({ documentId: 'd1', text: 'Check this' })
    expectConverged(harness, [owner, editor, commenter])
  })

  it('refuses a suggestion from someone without an account at a commenter link, since it carries a name (S-17)', async () => {
    const { harness } = await setup()
    await join(harness, 'Mona', 'owner', 'owner')
    const visitor = await visit(harness, 'visitor-c', 'commenter', 'signed-out')
    const refusals: unknown[] = []
    visitor.client.subscribe((event) => {
      if (event.type === 'refused') refusals.push(event.reason)
    })
    const state = visitor.client.documentState('d1')!
    const raw = state.tr.insertText(' maybe', endOfParagraph(state.doc, 's1'))
    visitor.client.dispatch('d1', suggestTransaction(state, raw, { id: 'visitor-c', name: '' }, '2026-10-16T09:00:00.000Z', () => 'visitor-c:s1')!)
    await harness.settle()
    expect(refusals).toEqual(['not-allowed'])
    expect(sectionText(harness.core.currentDocument('d1')!.doc, 's1')).toBe('One')
  })

  it('lets someone signed in at a commenter link comment, in their own name', async () => {
    const { harness } = await setup()
    const owner = await join(harness, 'Mona', 'owner', 'owner')
    const sam = await visit(harness, 'sam', 'commenter', 'link')
    sam.client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:sam:1', properties: { documentId: 'd1', text: 'Tighten', author: { id: 'sam', name: 'sam' } } }])
    await harness.settle()
    expect(owner.client.record('comments', 'd1:sam:1')).toEqual({ documentId: 'd1', text: 'Tighten', author: { id: 'sam', name: 'sam' } })
  })

  it('shows someone invited by name while here by name from then on, and one whose role goes, with the link open, as an animal', async () => {
    const { harness } = await setup()
    const owner = await join(harness, 'Mona', 'owner', 'owner')
    await visit(harness, 'sam', 'viewer', 'link')
    const visitor = await visit(harness, 'visitor-a', 'viewer', 'signed-out')
    await join(harness, 'cy', 'cy', 'editor')
    harness.core.updateAccess({ requestsWaiting: 0, generalAccess: 'viewer', members: { owner: 'owner', sam: 'editor', 'visitor-a': 'editor' } })
    await harness.settle()
    expect(owner.client.people().map((person) => [person.userId, person.name, person.animal])).toEqual([
      ['owner', 'Mona', null],
      ['sam', 'sam', null],
      // An id without an account is never a member's, whatever the list says.
      ['visitor-a', 'Anonymous Rabbit', 'rabbit'],
      ['cy', 'Anonymous Panda', 'panda'],
    ])
    expect(visitor.client.role()).toBe('viewer')
  })
})
