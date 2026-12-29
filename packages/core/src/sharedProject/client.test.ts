/**
 * The client, fed the server's frames by hand: what it shows after its own change, after
 * someone else's, after its own is confirmed, after a refusal and after a reconnect. The
 * real server is exercised against several of these clients in `apps/share`
 * (`projectRoom.test.ts`); here only the client's own promises are held to. The manuscript is
 * the real canvas schema, which also shows `@katib/core/canvasSchema` loads and steps with no
 * DOM at all (this suite runs in plain Node).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Schema, type Node as PMNode, type NodeSpec } from 'prosemirror-model'
import { TextSelection } from 'prosemirror-state'
import { Step, Transform } from 'prosemirror-transform'
import { CANVAS_SCHEMA_VERSION, canvasSchema, upgradeCanvasJSONThrough, type CanvasUpgrade } from '../canvasSchema'
import { SEND_TYPING_EVERY, SharedProjectClient, newClientId, snapshotHasUnsent, type ClientSnapshot, type SharedProjectEvent } from './client'
import { decodeClientFrame, encodeFrame, type AddDocumentFrame, type ClientFrame, type ServerFrame, type SubmitStepsFrame } from './frames'

const s = canvasSchema

function makeDoc(sections: readonly { id: string; text: string }[]): PMNode {
  return s.node('doc', null, [
    s.node('title', null, [s.text('A title')]),
    ...sections.map(({ id, text }) =>
      s.node('section', { id }, [s.node('heading', null, [s.text(`Heading ${id}`)]), s.node('paragraph', null, text ? [s.text(text)] : [])]),
    ),
  ])
}

/** The position just inside the end of a section's first paragraph. */
function endOfParagraph(doc: PMNode, sectionId: string): number {
  let found = -1
  doc.forEach((node, offset) => {
    if (node.type.name !== 'section' || node.attrs.id !== sectionId) return
    const heading = node.child(0)
    const paragraph = node.child(1)
    found = offset + 1 + heading.nodeSize + 1 + paragraph.content.size
  })
  if (found < 0) throw new Error(`no section ${sectionId}`)
  return found
}

function sectionText(doc: PMNode, sectionId: string): string {
  let text = ''
  doc.forEach((node) => {
    if (node.type.name === 'section' && node.attrs.id === sectionId) text = node.child(1).textContent
  })
  return text
}

function setup() {
  const clientId = newClientId('u1')
  const client = new SharedProjectClient({ clientId })
  const sent: ClientFrame[] = []
  const events: SharedProjectEvent[] = []
  client.subscribe((event) => events.push(event))
  client.connect((text) => sent.push(decodeClientFrame(text)!))
  const serve = (frame: ServerFrame) => client.receive(encodeFrame(frame))
  const doc = makeDoc([
    { id: 's1', text: 'One' },
    { id: 's2', text: 'Two' },
  ])
  serve({ t: 'project', colors: {}, role: 'editor', ref: 0, seq: 0, collections: {}, documents: [{ documentId: 'd1', version: 0, doc: doc.toJSON() }] })
  return { client, clientId, sent, events, serve, doc }
}

/** Someone else's steps, made against `doc`. */
function theirInsert(doc: PMNode, sectionId: string, text: string): unknown[] {
  const tr = new Transform(doc).insert(endOfParagraph(doc, sectionId), s.text(text))
  return tr.steps.map((step) => step.toJSON())
}

describe('SharedProjectClient — the manuscript', () => {
  it('joins with nothing held, and takes the project it is sent', () => {
    const { client, sent } = setup()
    expect(sent[0]).toMatchObject({ t: 'join', documents: [] })
    expect(client.status()).toBe('live')
    expect(client.role()).toBe('editor')
    expect(client.documentIds()).toEqual(['d1'])
    expect(client.version('d1')).toBe(0)
  })

  it('applies its own change at once and does not flicker back when someone else\'s and then its own confirmation arrive', () => {
    const { client, clientId, sent, serve, doc } = setup()
    const state = client.documentState('d1')!
    client.dispatch('d1', state.tr.insertText('!', endOfParagraph(state.doc, 's1')))
    expect(sectionText(client.documentState('d1')!.doc, 's1')).toBe('One!')
    const submitted = sent.at(-1)!
    expect(submitted).toMatchObject({ t: 'steps', documentId: 'd1', version: 0 })

    // Someone else's typing in s2 reached the server first; the server passed over ours.
    serve({ t: 'steps', documentId: 'd1', version: 0, steps: theirInsert(doc, 's2', '?'), clientIDs: ['u2:x'] })
    const after = client.documentState('d1')!.doc
    expect(sectionText(after, 's1')).toBe('One!')
    expect(sectionText(after, 's2')).toBe('Two?')
    expect(client.unconfirmedSteps('d1')).toBe(1)

    // Ours goes again at the new version, and is confirmed.
    const resent = sent.at(-1)!
    expect(resent).toMatchObject({ t: 'steps', documentId: 'd1', version: 1 })
    if (resent.t !== 'steps') throw new Error('expected steps')
    serve({ t: 'steps', documentId: 'd1', version: 1, steps: [...resent.steps], clientIDs: [clientId] })
    expect(sectionText(client.documentState('d1')!.doc, 's1')).toBe('One!')
    expect(client.unconfirmedSteps('d1')).toBe(0)
    expect(client.version('d1')).toBe(2)
    expect(client.droppedSteps('d1')).toBe(0)
  })

  it('sends a document\'s steps once per version, not on every keystroke', () => {
    const { client, sent } = setup()
    for (const char of 'abc') {
      const state = client.documentState('d1')!
      client.dispatch('d1', state.tr.insertText(char, endOfParagraph(state.doc, 's1')))
    }
    expect(sent.filter((frame) => frame.t === 'steps')).toHaveLength(1)
  })

  it('counts its steps a rebase drops, and hands over the document as it stood before', () => {
    const { client, serve, events, doc } = setup()
    const state = client.documentState('d1')!
    client.dispatch('d1', state.tr.insertText('lost', endOfParagraph(state.doc, 's2')))
    // Someone deleted s2 while that was on its way.
    let s2From = 0
    let s2To = 0
    doc.forEach((node, offset) => {
      if (node.attrs.id === 's2') {
        s2From = offset
        s2To = offset + node.nodeSize
      }
    })
    const steps = new Transform(doc).delete(s2From, s2To).steps.map((step) => step.toJSON())
    serve({ t: 'steps', documentId: 'd1', version: 0, steps, clientIDs: ['u2:x'] })
    expect(client.droppedSteps('d1')).toBe(1)
    const event = events.findLast((item) => item.type === 'document')
    expect(event).toMatchObject({ type: 'document', documentId: 'd1', dropped: 1 })
    if (event?.type !== 'document') throw new Error('expected a document event')
    expect(sectionText(event.before!, 's2')).toBe('Twolost')
    expect(client.documentState('d1')!.doc.childCount).toBe(2) // title and s1
  })

  /** The server's own two steps for a move (`moveSteps`, apps/share): the copy in, the section out. */
  function theirMove(doc: PMNode, sectionId: string, before: string | null): unknown[] {
    const at = (id: string | null) => {
      let found = doc.content.size
      doc.forEach((node, offset) => {
        if (id !== null && node.attrs.id === id) found = offset
      })
      return found
    }
    const [from, section] = [at(sectionId), doc.nodeAt(at(sectionId))!]
    const tr = new Transform(doc).insert(at(before), section)
    return tr.delete(tr.mapping.map(from, 1), tr.mapping.map(from + section.nodeSize, -1)).steps.map((step) => step.toJSON())
  }

  it.each([
    ['up', 's3', 's1', ['s3', 's1', 's2']],
    ['down', 's1', null, ['s2', 's3', 's1']],
  ] as const)('what is typed in a section goes with it when someone moves it %s, and the caret too', (_way, moved, before, order) => {
    const { client, clientId, serve, sent, events } = setup()
    const doc = makeDoc([{ id: 's1', text: 'One' }, { id: 's2', text: 'Two' }, { id: 's3', text: 'Three' }])
    serve({ t: 'document', documentId: 'd1', version: 0, doc: doc.toJSON() })
    const type = (text: string) => {
      const state = client.documentState('d1')!
      const tr = state.tr.insertText(text, state.selection.from)
      client.dispatch('d1', tr)
    }
    const start = client.documentState('d1')!
    client.dispatch('d1', start.tr.setSelection(TextSelection.create(start.doc, endOfParagraph(start.doc, moved))))
    type(' and')
    type(' more')
    // The same batch has someone else's word before the move.
    const words = theirInsert(doc, 's2', '?')
    const after = new Transform(doc).insert(endOfParagraph(doc, 's2'), s.text('?')).doc
    const steps = [...words, ...theirMove(after, moved, before)]
    serve({ t: 'steps', documentId: 'd1', version: 0, steps, clientIDs: steps.map(() => 'server') })

    const text = { s1: 'One', s2: 'Two?', s3: 'Three' }[moved]
    const page = client.documentState('d1')!
    expect(page.doc.content.content.slice(1).map((node) => node.attrs.id as string)).toEqual(order)
    expect(sectionText(page.doc, moved)).toBe(`${text} and more`)
    expect(client.droppedSteps('d1')).toBe(0)
    expect(client.version('d1')).toBe(3)
    expect(events.findLast((item) => item.type === 'document')).toMatchObject({ dropped: 0 })
    // The caret is where it was in the words, so the next go after them.
    type(' again')
    expect(sectionText(client.documentState('d1')!.doc, moved)).toBe(`${text} and more again`)
    page.doc.check()

    // They go to the server as steps that hold on its page, and are confirmed.
    const theirs = steps.reduce<PMNode>((held, step) => Step.fromJSON(s, step as object).apply(held).doc!, doc)
    const resent = sent.findLast((frame): frame is SubmitStepsFrame => frame.t === 'steps' && frame.version === 3)!
    const confirmed = resent.steps.reduce<PMNode>((held, step) => Step.fromJSON(s, step as object).apply(held).doc!, theirs)
    expect(sectionText(confirmed, moved)).toBe(`${text} and more`)
    serve({ t: 'steps', documentId: 'd1', version: 3, steps: [...resent.steps], clientIDs: resent.steps.map(() => clientId) })
    expect(client.version('d1')).toBe(3 + resent.steps.length)
    expect(sectionText(client.documentState('d1')!.doc, moved)).toBe(`${text} and more again`)
  })

  it('does not move a section until the server does it', () => {
    const { client, clientId, serve, sent, doc, events } = setup()
    const ref = client.moveSection('d1', 's2', 's1')
    expect(sent.at(-1)).toEqual({ t: 'move', ref, documentId: 'd1', sectionId: 's2', before: 's1' })
    expect(client.documentState('d1')!.doc.child(1).attrs.id).toBe('s1')
    expect(client.pendingMoves()).toHaveLength(1)

    const s2 = doc.child(2)
    const tr = new Transform(doc).insert(doc.child(0).nodeSize, s2)
    tr.delete(tr.mapping.map(doc.child(0).nodeSize + doc.child(1).nodeSize), tr.mapping.map(doc.content.size, -1))
    serve({
      t: 'steps',
      documentId: 'd1',
      version: 0,
      steps: tr.steps.map((step) => step.toJSON()),
      clientIDs: tr.steps.map(() => 'server'),
      move: { origin: clientId, ref },
    })
    expect(client.documentState('d1')!.doc.child(1).attrs.id).toBe('s2')
    expect(client.pendingMoves()).toHaveLength(0)
    // What the count and its lateness say aside (a client with no batches is late at once).
    const told = events.filter((event) => event.type !== 'unconfirmed' && event.type !== 'late')
    expect(told.at(-1)).toEqual({ type: 'moved', ref, documentId: 'd1' })
    // The move was this client's one unconfirmed change; now there are none (S-6a).
    expect(events.filter((event) => event.type === 'unconfirmed').at(-1)).toEqual({ type: 'unconfirmed', count: 0 })
    expect(client.late()).toBe(false)
  })

  it('replaces a document whole when the server sends it, counting what it drops', () => {
    const { client, serve } = setup()
    const state = client.documentState('d1')!
    client.dispatch('d1', state.tr.insertText('x', endOfParagraph(state.doc, 's1')))
    serve({ t: 'refused', reason: 'not-allowed', documentId: 'd1' })
    serve({ t: 'document', documentId: 'd1', version: 0, doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() })
    expect(sectionText(client.documentState('d1')!.doc, 's1')).toBe('One')
    expect(client.unconfirmedSteps('d1')).toBe(0)
    expect(client.droppedSteps('d1')).toBe(1)
  })
})

describe('SharedProjectClient — a role changed while here', () => {
  it('takes the new role and says so', () => {
    const { client, events, serve } = setup()
    serve({ t: 'role', role: 'commenter' })
    expect(client.role()).toBe('commenter')
    expect(events.at(-1)).toEqual({ type: 'role', role: 'commenter' })
  })
})

describe("SharedProjectClient — each person's colour (S-17)", () => {
  it("takes everyone's from the join's answer and a newcomer's from who is here, and keeps them in its copy", () => {
    const { client, serve } = setup()
    expect(client.colorOf('u2')).toBeNull()
    serve({ t: 'project', colors: { u1: 0, u2: 3 }, role: 'editor', ref: 0, seq: 0, collections: {}, documents: [{ documentId: 'd1', version: 0, doc: null }] })
    expect(client.colorOf('u2')).toBe(3)
    serve({ t: 'presence', people: [{ id: 'u3:a', userId: 'u3', name: 'Sam', animal: null, picture: null, away: false, color: 7, documentId: null, version: null, anchor: null, head: null }] })
    // Someone who has left keeps theirs: their suggestions stay on the page.
    serve({ t: 'presence', people: [] })
    expect([client.colorOf('u1'), client.colorOf('u2'), client.colorOf('u3')]).toEqual([0, 3, 7])
    const again = new SharedProjectClient({ clientId: newClientId('u1') })
    again.restore(JSON.parse(JSON.stringify(client.snapshot())) as ClientSnapshot)
    expect(again.colorOf('u3')).toBe(7)
  })
})

describe('SharedProjectClient — records', () => {
  it('shows its own change at once and keeps it over someone else\'s until its own is confirmed', () => {
    const { client, clientId, serve, sent } = setup()
    serve({ t: 'records', seq: 1, by: 'u2', at: 1, origin: 'u2:x', ref: 1, ops: [{ op: 'create', collection: 'comments', id: 'c1', properties: { text: 'a' } }] })
    const ref = client.changeRecords([{ op: 'set', collection: 'comments', id: 'c1', properties: { text: 'mine' } }])
    expect(client.record('comments', 'c1')).toEqual({ text: 'mine' })
    expect(sent.at(-1)).toEqual({ t: 'records', ref, ops: [{ op: 'set', collection: 'comments', id: 'c1', properties: { text: 'mine' } }] })

    serve({ t: 'records', seq: 2, by: 'u2', at: 2, origin: 'u2:x', ref: 2, ops: [{ op: 'set', collection: 'comments', id: 'c1', properties: { text: 'theirs' } }] })
    expect(client.record('comments', 'c1')).toEqual({ text: 'mine' })

    serve({ t: 'records', seq: 3, by: 'u1', at: 3, origin: clientId, ref, ops: [{ op: 'set', collection: 'comments', id: 'c1', properties: { text: 'mine' } }] })
    expect(client.record('comments', 'c1')).toEqual({ text: 'mine' })
  })

  it('takes back a change the server refuses', () => {
    const { client, serve } = setup()
    const ref = client.changeRecords([{ op: 'create', collection: 'takes', id: 't1', properties: { text: 'x' } }])
    expect(client.recordIds('takes')).toEqual(['t1'])
    serve({ t: 'refused', reason: 'not-allowed', ref })
    expect(client.recordIds('takes')).toEqual([])
  })
})

describe('SharedProjectClient — reconnecting', () => {
  it('names each document\'s version, sends again only what the server had not accepted, and catches up', () => {
    const { client, clientId, serve, sent, doc } = setup()
    const first = client.changeRecords([{ op: 'create', collection: 'comments', id: 'c1', properties: { text: 'a' } }])
    client.disconnect()
    const second = client.changeRecords([{ op: 'create', collection: 'comments', id: 'c2', properties: { text: 'b' } }])
    const state = client.documentState('d1')!
    client.dispatch('d1', state.tr.insertText('!', endOfParagraph(state.doc, 's1')))
    expect(client.status()).toBe('offline')

    sent.length = 0
    client.connect((text) => sent.push(decodeClientFrame(text)!))
    expect(sent).toEqual([{ t: 'join', clientId, documents: [{ documentId: 'd1', version: 0 }] }])

    // The server had taken the first change before the connection dropped, and someone typed.
    serve({
      t: 'project',
      colors: {},
      role: 'editor',
      ref: first,
      seq: 4,
      collections: { comments: { c1: { text: 'a' } } },
      documents: [{ documentId: 'd1', version: 1, doc: null }],
    })
    expect(sent.filter((frame) => frame.t === 'records')).toEqual([
      { t: 'records', ref: second, ops: [{ op: 'create', collection: 'comments', id: 'c2', properties: { text: 'b' } }] },
    ])
    expect(sent.some((frame) => frame.t === 'steps')).toBe(false) // behind: it waits for the steps

    serve({ t: 'steps', documentId: 'd1', version: 0, steps: theirInsert(doc, 's2', '?'), clientIDs: ['u2:x'] })
    expect(sent.at(-1)).toMatchObject({ t: 'steps', documentId: 'd1', version: 1 })
    expect(sectionText(client.documentState('d1')!.doc, 's1')).toBe('One!')
    expect(client.record('comments', 'c2')).toEqual({ text: 'b' })
  })
})

describe("SharedProjectClient — the device's copy (S-12)", () => {
  /** Changes made with the connection down: a record, a move, a new document and typing. */
  function offlineWork() {
    const built = setup()
    const { client } = built
    client.disconnect()
    const record = client.changeRecords([{ op: 'create', collection: 'comments', id: 'c1', properties: { text: 'kept' } }])
    const move = client.moveSection('d1', 's2', 's1')
    const add = client.addDocument('d2', makeDoc([{ id: 't1', text: 'New' }]))
    const state = client.documentState('d1')!
    client.dispatch('d1', state.tr.insertText('!', endOfParagraph(state.doc, 's1')))
    return { ...built, record, move, add }
  }

  it('keeps, as plain data, the confirmed text and every change not yet sent', () => {
    const { client, clientId, doc, record, move, add } = offlineWork()
    const snapshot = JSON.parse(JSON.stringify(client.snapshot())) as ReturnType<SharedProjectClient['snapshot']>
    expect(snapshot).not.toBeNull()
    expect(snapshot!.clientId).toBe(clientId)
    expect(snapshot!.role).toBe('editor')
    // The document as the server confirmed it, and the typing over it.
    expect(snapshot!.documents).toEqual([{ documentId: 'd1', version: 0, doc: doc.toJSON(), steps: [expect.any(Object)] }])
    expect(snapshot!.outbox.map((frame) => [frame.t, frame.ref])).toEqual([
      ['records', record],
      ['move', move],
      ['add-document', add],
    ])
    expect(snapshotHasUnsent(snapshot!)).toBe(true)
  })

  it('restored under its own id, it shows the work again and sends it when the connection is back', () => {
    const { client, clientId, record, move, add } = offlineWork()
    const snapshot = JSON.parse(JSON.stringify(client.snapshot())) as NonNullable<ReturnType<SharedProjectClient['snapshot']>>
    const again = new SharedProjectClient({ clientId })
    again.restore(snapshot)
    expect(again.status()).toBe('offline')
    expect(again.role()).toBe('editor')
    expect(sectionText(again.documentState('d1')!.doc, 's1')).toBe('One!')
    expect(again.unconfirmedSteps('d1')).toBe(1)
    expect(again.record('comments', 'c1')).toEqual({ text: 'kept' })
    expect(again.pendingMoves()).toEqual([{ ref: move, documentId: 'd1', sectionId: 's2', before: 's1' }])
    expect(again.unconfirmed()).toBe(4)

    const sent: ClientFrame[] = []
    again.connect((text) => sent.push(decodeClientFrame(text)!))
    expect(sent).toEqual([{ t: 'join', clientId, documents: [{ documentId: 'd1', version: 0 }] }])
    again.receive(encodeFrame({ t: 'project', colors: {}, role: 'editor', ref: 0, seq: 0, collections: {}, documents: [{ documentId: 'd1', version: 0, doc: null }] }))
    expect(sent.slice(1).map((frame) => frame.t).filter((t) => t !== 'presence')).toEqual(['records', 'move', 'add-document', 'steps'])
    expect(sent.find((frame) => frame.t === 'records')).toMatchObject({ ref: record })
    expect(sent.find((frame) => frame.t === 'add-document')).toMatchObject({ ref: add, documentId: 'd2' })
    // A new change goes out after them, never under a number already used.
    expect(again.changeRecords([{ op: 'create', collection: 'comments', id: 'c3', properties: {} }])).toBeGreaterThan(add)
  })

  it('restored under another id, it takes the content and none of the changes', () => {
    const { client } = offlineWork()
    const snapshot = client.snapshot()!
    const fresh = new SharedProjectClient({ clientId: newClientId('u1') })
    fresh.restore(snapshot)
    expect(sectionText(fresh.documentState('d1')!.doc, 's1')).toBe('One')
    expect(fresh.unconfirmed()).toBe(0)
    expect(fresh.recordIds('comments')).toEqual([])
    expect(fresh.version('d1')).toBe(0)
  })

  it('restores only into a fresh client', () => {
    const { client } = setup()
    expect(() => client.restore(client.snapshot()!)).toThrow(/fresh/)
  })
})

describe("SharedProjectClient — the device's copy carries its schema version (G-1)", () => {
  /** The canvas schema with an `align` on each paragraph, and version 2's upgrade that sets it:
   *  what a schema change and its upgrade would be, for a copy written at version 1. */
  function versionTwo() {
    const paragraph = s.spec.nodes.get('paragraph') as NodeSpec
    const schema = new Schema({
      nodes: s.spec.nodes.update('paragraph', { ...paragraph, attrs: { ...paragraph.attrs, align: { default: 'start' } } }),
      marks: s.spec.marks,
    })
    // The version after the schema's own: the real chain up to it, then this test's change.
    const next = CANVAS_SCHEMA_VERSION + 1
    const upgrades: Record<number, CanvasUpgrade> = {
      2: {},
      3: {},
      [next]: { node: (json) => (json.type === 'paragraph' ? { ...json, attrs: { ...(json.attrs as object), align: 'end' } } : json) },
    }
    const froms: number[] = []
    const versioning = {
      version: next,
      upgrade: (json: unknown, from: number) => {
        froms.push(from)
        return upgradeCanvasJSONThrough(json, from, next, upgrades)
      },
    }
    return { schema, versioning, froms }
  }

  /** Typing and a new document made with the connection down, the copy as a device keeps it. */
  function offlineCopy(): ClientSnapshot {
    const { client } = setup()
    client.disconnect()
    const state = client.documentState('d1')!
    // A new paragraph: a step whose slice carries paragraph nodes.
    client.dispatch('d1', state.tr.split(endOfParagraph(state.doc, 's1')))
    client.addDocument('d2', makeDoc([{ id: 't1', text: 'New' }]))
    return JSON.parse(JSON.stringify(client.snapshot())) as ClientSnapshot
  }

  it('writes the schema version it holds its documents in', () => {
    expect(offlineCopy().schemaVersion).toBe(CANVAS_SCHEMA_VERSION)
  })

  it('reads a copy written before the version was kept as version 1', () => {
    const { schemaVersion: _written, ...older } = offlineCopy()
    const { schema, versioning, froms } = versionTwo()
    const again = new SharedProjectClient({ clientId: older.clientId, schema, versioning })
    again.restore(older)
    expect(froms.length).toBeGreaterThan(0)
    expect(froms.every((from) => from === 1)).toBe(true)
    // With the schema's own version, a copy with no version reads as it was written.
    const plain = new SharedProjectClient({ clientId: older.clientId })
    plain.restore(older)
    expect(plain.unconfirmedSteps('d1')).toBe(1)
  })

  it('upgrades each document, each step not yet confirmed and each new document still to send', () => {
    const copy = offlineCopy()
    const { schema, versioning } = versionTwo()
    const again = new SharedProjectClient({ clientId: copy.clientId, schema, versioning })
    again.restore(copy)
    const section = again.documentState('d1')!.doc.child(1)
    // The confirmed paragraph and the one the offline step made, both upgraded.
    expect(section.childCount).toBe(3)
    expect([section.child(1).attrs.align, section.child(2).attrs.align]).toEqual(['end', 'end'])
    expect(again.unconfirmedSteps('d1')).toBe(1)
    const sent: ClientFrame[] = []
    again.connect((text) => sent.push(decodeClientFrame(text)!))
    again.receive(encodeFrame({ t: 'project', colors: {}, role: 'editor', ref: 0, seq: 0, collections: {}, documents: [{ documentId: 'd1', version: 0, doc: null }] }))
    const add = sent.find((frame): frame is AddDocumentFrame => frame.t === 'add-document')!
    expect(schema.nodeFromJSON(add.doc).child(1).child(1).attrs.align).toBe('end')
    // What it writes now is at the version it reads.
    expect(again.snapshot()!.schemaVersion).toBe(CANVAS_SCHEMA_VERSION + 1)
  })

  it('takes nothing from a copy a newer studio wrote, so the project comes whole from the server', () => {
    const copy = { ...offlineCopy(), schemaVersion: CANVAS_SCHEMA_VERSION + 1 }
    const again = new SharedProjectClient({ clientId: copy.clientId })
    expect(() => again.restore(copy)).toThrow(/newer/)
    expect(again.documentIds()).toEqual([])
    expect(again.unconfirmed()).toBe(0)
    expect(again.role()).toBeNull()
  })

  it('keeps a document whose steps no longer apply, with the steps that did, counting the rest', () => {
    const copy = offlineCopy()
    const broken: ClientSnapshot = {
      ...copy,
      documents: copy.documents.map((entry) => ({ ...entry, steps: [...entry.steps, { stepType: 'replace', from: 9_999, to: 9_999 }] })),
    }
    const again = new SharedProjectClient({ clientId: copy.clientId })
    again.restore(broken)
    expect(again.documentState('d1')!.doc.child(1).childCount).toBe(3)
    expect(again.unconfirmedSteps('d1')).toBe(1)
    expect(again.droppedSteps('d1')).toBe(1)
  })
})

describe('SharedProjectClient — typing in batches, the caret for the others (COST-1; ADR 0249 points 2 and 3)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  /** A studio as the studio builds it: typing waits `SEND_TYPING_EVERY`. */
  function batching() {
    const clientId = newClientId('u1')
    const client = new SharedProjectClient({ clientId, sendEvery: SEND_TYPING_EVERY })
    const sent: ClientFrame[] = []
    client.connect((text) => sent.push(decodeClientFrame(text)!))
    const serve = (frame: ServerFrame) => client.receive(encodeFrame(frame))
    const doc = makeDoc([
      { id: 's1', text: 'One' },
      { id: 's2', text: 'Two' },
    ])
    serve({ t: 'project', colors: {}, role: 'editor', ref: 0, seq: 0, collections: {}, documents: [{ documentId: 'd1', version: 0, doc: doc.toJSON() }] })
    const typeAt = (sectionId: string, text: string) => {
      const state = client.documentState('d1')!
      client.dispatch('d1', state.tr.insertText(text, endOfParagraph(state.doc, sectionId)))
    }
    const person = (id: string, userId: string) => ({ id, userId, name: userId, animal: null, picture: null, away: false, color: 0, documentId: null, version: null, anchor: null, head: null })
    const here = (...others: string[]) =>
      serve({ t: 'presence', people: [person(clientId, 'u1'), ...others.map((other) => person(`${other}:x`, other))] })
    const steps = () => sent.filter((frame): frame is SubmitStepsFrame => frame.t === 'steps')
    return { client, clientId, sent, serve, doc, typeAt, here, steps }
  }

  it('alone, sends its typing once 10 seconds have gone by since the first keystroke waiting, as one frame', () => {
    const { typeAt, steps, client } = batching()
    for (const char of 'abc') typeAt('s1', char)
    vi.advanceTimersByTime(9_999)
    expect(steps()).toHaveLength(0)
    // The words are this client's, shown and counted, while they wait.
    expect(sectionText(client.documentState('d1')!.doc, 's1')).toBe('Oneabc')
    expect(client.unconfirmed()).toBe(3)
    vi.advanceTimersByTime(1)
    expect(steps()).toHaveLength(1)
    expect(steps()[0]).toMatchObject({ t: 'steps', documentId: 'd1', version: 0 })
    expect(steps()[0]!.steps).toHaveLength(3)
  })

  it('with someone else here, sends it every second', () => {
    const { typeAt, steps, here } = batching()
    here('u2')
    typeAt('s1', 'a')
    vi.advanceTimersByTime(999)
    expect(steps()).toHaveLength(0)
    vi.advanceTimersByTime(1)
    expect(steps()).toHaveLength(1)
  })

  it('keeps what is typed while a batch is on its way for the next window after its confirmation', () => {
    const { typeAt, steps, serve, clientId } = batching()
    typeAt('s1', 'a')
    vi.advanceTimersByTime(10_000)
    const first = steps()[0]!
    typeAt('s1', 'b')
    serve({ t: 'steps', documentId: 'd1', version: 0, steps: [...first.steps], clientIDs: [clientId] })
    expect(steps()).toHaveLength(1)
    vi.advanceTimersByTime(10_000)
    expect(steps()).toHaveLength(2)
    expect(steps()[1]).toMatchObject({ version: 1 })
  })

  it('sends a batch someone else passed over again at once, rebased', () => {
    const { typeAt, steps, serve, doc } = batching()
    typeAt('s1', 'a')
    vi.advanceTimersByTime(10_000)
    expect(steps()).toHaveLength(1)
    // Someone else's steps landed first: the server passes this client's frame over.
    serve({ t: 'steps', documentId: 'd1', version: 0, steps: theirInsert(doc, 's2', '?'), clientIDs: ['u2:x'] })
    expect(steps()).toHaveLength(2)
    expect(steps()[1]).toMatchObject({ version: 1 })
  })

  it('sends what waits at once when someone arrives, and sends now when asked', () => {
    const { typeAt, steps, here } = batching()
    typeAt('s1', 'a')
    here('u2')
    expect(steps()).toHaveLength(1)
    const again = batching()
    again.typeAt('s1', 'b')
    again.client.sendNow()
    expect(again.steps()).toHaveLength(1)
  })

  it('sends on reconnecting what waited, not a window later', () => {
    const { client, typeAt, sent, serve } = batching()
    typeAt('s1', 'a')
    client.disconnect()
    sent.length = 0
    client.connect((text) => sent.push(decodeClientFrame(text)!))
    serve({ t: 'project', colors: {}, role: 'editor', ref: 0, seq: 0, collections: {}, documents: [{ documentId: 'd1', version: 0, doc: null }] })
    expect(sent.filter((frame) => frame.t === 'steps')).toHaveLength(1)
  })

  it('is late only when a change is not confirmed a window after it was due, and says so', () => {
    const { client, clientId, typeAt, steps, serve } = batching()
    const said: boolean[] = []
    client.subscribe((event) => {
      if (event.type === 'late') said.push(event.late)
    })
    typeAt('s1', 'a')
    // Waiting for its turn, then on its way within its window: expected, not late.
    vi.advanceTimersByTime(10_000)
    expect(steps()).toHaveLength(1)
    vi.advanceTimersByTime(9_999)
    expect(client.late()).toBe(false)
    vi.advanceTimersByTime(1)
    expect(client.late()).toBe(true)
    expect(said).toEqual([true])
    serve({ t: 'steps', documentId: 'd1', version: 0, steps: [...steps()[0]!.steps], clientIDs: [clientId] })
    expect(client.late()).toBe(false)
    expect(said).toEqual([true, false])
  })

  it('times what goes at once from when it went: a change of the records, a batch sent when someone arrives', () => {
    const { client, typeAt, here } = batching()
    client.changeRecords([{ op: 'set', collection: 'document', id: 'd1', properties: { title: 'Two' } }])
    vi.advanceTimersByTime(9_999)
    expect(client.late()).toBe(false)
    vi.advanceTimersByTime(1)
    expect(client.late()).toBe(true)

    const again = batching()
    again.typeAt('s1', 'a')
    vi.advanceTimersByTime(5_000)
    // Someone arrives: the batch goes now, and a second is its window from now.
    again.here('u2')
    vi.advanceTimersByTime(999)
    expect(again.client.late()).toBe(false)
    vi.advanceTimersByTime(1)
    expect(again.client.late()).toBe(true)
    void typeAt
    void here
  })

  it('is never late without the connection: offline is its own state', () => {
    const { client, typeAt } = batching()
    typeAt('s1', 'a')
    client.disconnect()
    vi.advanceTimersByTime(60_000)
    expect(client.late()).toBe(false)
  })

  it('sends the caret only while someone else is here, and at once when they arrive', () => {
    const { client, sent, here } = batching()
    client.setPresence('d1', { anchor: 3, head: 3 })
    expect(sent.some((frame) => frame.t === 'presence')).toBe(false)
    here('u2')
    expect(sent.filter((frame) => frame.t === 'presence')).toEqual([{ t: 'presence', documentId: 'd1', version: 0, anchor: 3, head: 3, away: false }])
    client.setPresence('d1', { anchor: 4, head: 4 })
    expect(sent.filter((frame) => frame.t === 'presence')).toHaveLength(2)
    // The tab hidden (S-16): the same place, away, at once; and back again.
    client.setAway(true)
    expect(sent.filter((frame) => frame.t === 'presence').at(-1)).toEqual({ t: 'presence', documentId: 'd1', version: 0, anchor: 4, head: 4, away: true })
    client.setAway(true)
    expect(sent.filter((frame) => frame.t === 'presence')).toHaveLength(3)
    client.setAway(false)
    expect(sent.filter((frame) => frame.t === 'presence').at(-1)).toEqual({ t: 'presence', documentId: 'd1', version: 0, anchor: 4, head: 4, away: false })
    // The same person on another device is someone else here too: the caret is theirs to see.
    const other = batching()
    other.serve({ t: 'presence', people: [{ id: other.clientId, userId: 'u1', name: 'u1', animal: null, picture: null, away: false, color: 0, documentId: null, version: null, anchor: null, head: null }, { id: 'u1:phone', userId: 'u1', name: 'u1', animal: null, picture: null, away: false, color: 1, documentId: null, version: null, anchor: null, head: null }] })
    other.client.setPresence('d1', { anchor: 3, head: 3 })
    expect(other.sent.some((frame) => frame.t === 'presence')).toBe(true)
  })
})

describe('SharedProjectClient — somebody with some pages, until a day (ADR 0259 point 10)', () => {
  const page = (documentId: string) => ({ documentId, version: 0, doc: makeDoc([{ id: 's1', text: 'One' }]).toJSON() })
  const frame = (pages: string[], limits?: { somePages: boolean; until: number | null; now: number }): ServerFrame => ({ t: 'project', colors: {}, role: 'editor', ref: 0, seq: 0, collections: {}, documents: pages.map(page), ...(limits && { limits }) })
  const type = (client: SharedProjectClient, id: string) => {
    const state = client.documentState(id)!
    client.dispatch(id, state.tr.insertText(' mine', endOfParagraph(state.doc, 's1')))
  }

  it('counts their day by the server, whatever this device says the time is, and keeps it with its copy', () => {
    const { client, serve } = setup()
    expect(client.limits()).toBeNull()
    vi.useFakeTimers({ now: 1_000_000 })
    serve(frame(['d1'], { somePages: true, until: 9_000, now: 4_000 }))
    expect(client.limits()).toEqual({ somePages: true, until: 1_005_000 })
    expect(client.snapshot()!.limits).toEqual({ somePages: true, until: 1_005_000 })
    serve(frame(['d1']))
    expect(client.limits()).toBeNull()
    vi.useRealTimers()
  })

  it('lets a page go that is taken, hands over what was written in it, and sends nothing of it', () => {
    const { client, sent, events, serve } = setup()
    serve(frame(['d1', 'd2'], { somePages: true, until: null, now: 0 }))
    client.disconnect()
    type(client, 'd1')
    type(client, 'd2')
    client.changeRecords([{ op: 'create', collection: 'comments', id: 'd1:c', properties: { documentId: 'd1', body: 'Why?' } }])
    client.connect((text) => sent.push(decodeClientFrame(text)!))
    sent.length = 0
    serve(frame(['d2'], { somePages: true, until: null, now: 0 }))
    const gone = events.find((event) => event.type === 'pages-gone')
    if (gone?.type !== 'pages-gone') throw new Error('no page went')
    expect(gone.documentIds).toEqual(['d1'])
    expect(gone.unsent!.documents.map(({ documentId }) => documentId)).toEqual(['d1'])
    expect(gone.unsent!.outbox).toHaveLength(1)
    expect(client.documentIds()).toEqual(['d2'])
    expect(client.record('comments', 'd1:c')).toBeUndefined()
    expect(JSON.stringify(sent)).not.toContain('d1')
    expect(JSON.stringify(client.snapshot())).not.toContain('Why?')
  })
})
