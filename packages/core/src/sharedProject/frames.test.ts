import { describe, expect, it } from 'vitest'
import {
  decodeClientFrame,
  decodeServerFrame,
  encodeFrame,
  parseClientFrame,
  parseServerFrame,
  SHARED_PROJECT_LIMITS,
  type ClientFrame,
  type ServerFrame,
} from './frames'

const STEP = { stepType: 'replace', from: 1, to: 1 }

const CLIENT_FRAMES: ClientFrame[] = [
  { t: 'join', clientId: 'u1:a', documents: [] },
  { t: 'join', clientId: 'u1:a', documents: [{ documentId: 'd1', version: 0 }, { documentId: 'd2', version: 12 }] },
  { t: 'steps', documentId: 'd1', version: 3, steps: [STEP] },
  {
    t: 'records',
    ref: 1,
    ops: [
      { op: 'create', collection: 'comments', id: 'u1:c', properties: { text: 'hi' } },
      { op: 'set', collection: 'comments', id: 'u1:c', properties: { text: 'hi there' } },
      { op: 'delete', collection: 'comments', id: 'u1:c' },
    ],
  },
  { t: 'move', ref: 2, documentId: 'd1', sectionId: 's2', before: 's1' },
  { t: 'move', ref: 3, documentId: 'd1', sectionId: 's2', before: null },
  { t: 'add-document', ref: 4, documentId: 'd3', doc: { type: 'doc', content: [] } },
  { t: 'presence', documentId: 'd1', version: 3, anchor: 5, head: 9 },
  { t: 'presence', documentId: 'd1', version: null, anchor: null, head: null },
  { t: 'presence', documentId: null, version: null, anchor: null, head: null },
  { t: 'presence', documentId: 'd1', version: 3, anchor: 5, head: 5, away: true },
  { t: 'piece', batch: 'b1', index: 0, count: 2, chunk: '{"t":' },
]

const SERVER_FRAMES: ServerFrame[] = [
  {
    t: 'project',
    colors: { u1: 0, u2: 3 },
    role: 'editor',
    ref: 0,
    seq: 7,
    collections: { comments: { 'u1:c': { text: 'hi' } } },
    documents: [
      { documentId: 'd1', version: 3, doc: { type: 'doc', content: [] } },
      { documentId: 'd2', version: 12, doc: null },
    ],
  },
  { t: 'steps', documentId: 'd1', version: 3, steps: [STEP], clientIDs: ['u1:a'] },
  { t: 'steps', documentId: 'd1', version: 3, steps: [STEP, STEP], clientIDs: ['server', 'server'], move: { origin: 'u1:a', ref: 2 } },
  { t: 'steps', documentId: 'd1', version: 3, steps: [], clientIDs: [], move: { origin: 'u1:a', ref: 2 } },
  { t: 'document', documentId: 'd1', version: 3, doc: { type: 'doc', content: [] } },
  {
    t: 'records',
    seq: 8,
    by: 'u1',
    at: 1_790_000_000_000,
    origin: 'u1:a',
    ref: 1,
    ops: [{ op: 'set', collection: 'comments', id: 'u1:c', properties: { text: 'x' } }],
  },
  {
    t: 'presence',
    people: [
      { id: 'u1:a', userId: 'u1', name: 'منذر', animal: 'panda', picture: null, away: false, color: 0, documentId: 'd1', version: 3, anchor: 5, head: 5 },
      { id: 'u2:b', userId: 'u2', name: 'Sam', animal: null, picture: 'https://lh3.googleusercontent.com/a/sam=s96-c', away: true, color: 1, documentId: null, version: null, anchor: null, head: null },
    ],
  },
  { t: 'role', role: 'viewer' },
  { t: 'requests', waiting: 0 },
  { t: 'requests', waiting: 3 },
  { t: 'refused', reason: 'not-allowed', ref: 1 },
  { t: 'refused', reason: 'bad-frame', documentId: 'd1' },
  { t: 'refused', reason: 'no-project' },
  { t: 'refused', reason: 'storage-full', ref: 2 },
  { t: 'piece', batch: 'b1', index: 1, count: 2, chunk: '"x"}' },
]

describe('the frames round-trip every real shape', () => {
  it('client frames', () => {
    for (const frame of CLIENT_FRAMES) expect(decodeClientFrame(encodeFrame(frame))).toEqual(frame)
  })

  it('server frames', () => {
    for (const frame of SERVER_FRAMES) expect(decodeServerFrame(encodeFrame(frame))).toEqual(frame)
  })
})

describe('the frames refuse anything malformed', () => {
  it('refuses a frame with an extra field or a missing one', () => {
    for (const frame of CLIENT_FRAMES) {
      expect(parseClientFrame({ ...frame, extra: 1 })).toBeNull()
      const [firstKey] = Object.keys(frame).filter((key) => key !== 't')
      const missing: Record<string, unknown> = { ...frame }
      delete missing[firstKey!]
      expect(parseClientFrame(missing)).toBeNull()
    }
    for (const frame of SERVER_FRAMES) expect(parseServerFrame({ ...frame, extra: 1 })).toBeNull()
  })

  it('takes a profile picture only at an https address (S-16)', () => {
    // A quote in the address is no risk: the face sets it as an attribute, which React escapes.
    const person = { id: 'u2:b', userId: 'u2', name: 'Sam', animal: null, away: false, color: 1, documentId: null, version: null, anchor: null, head: null }
    for (const picture of ['http://example.com/a.png', 'javascript:alert(1)', 'data:image/png;base64,AAAA', `https://a.example/${'x'.repeat(2048)}`, 7]) {
      expect(parseServerFrame({ t: 'presence', people: [{ ...person, picture }] }), String(picture)).toBeNull()
    }
    expect(parseServerFrame({ t: 'presence', people: [{ ...person, picture: 'https://lh3.googleusercontent.com/a/x' }] })).not.toBeNull()
    expect(parseServerFrame({ t: 'requests', waiting: -1 })).toBeNull()
    expect(parseClientFrame({ t: 'presence', documentId: null, version: null, anchor: null, head: null, away: 'yes' })).toBeNull()
  })

  it('refuses text that is not JSON, and a kind of frame it does not know', () => {
    expect(decodeClientFrame('not json')).toBeNull()
    expect(decodeServerFrame('{"t":"project"')).toBeNull()
    expect(parseClientFrame({ t: 'need-project' })).toBeNull()
    expect(parseClientFrame(null)).toBeNull()
    expect(parseClientFrame([])).toBeNull()
  })

  it('keeps the two directions apart: a server frame is not a client frame', () => {
    expect(parseClientFrame(SERVER_FRAMES[1])).toBeNull() // confirmed steps carry client ids
    expect(parseServerFrame(CLIENT_FRAMES[2])).toBeNull() // submitted steps do not
    expect(parseServerFrame(CLIENT_FRAMES[3])).toBeNull() // submitted records have no seq
  })

  it('refuses bad numbers: a negative or fractional version, a ref of 0', () => {
    expect(parseClientFrame({ t: 'steps', documentId: 'd1', version: -1, steps: [STEP] })).toBeNull()
    expect(parseClientFrame({ t: 'steps', documentId: 'd1', version: 1.5, steps: [STEP] })).toBeNull()
    expect(parseClientFrame({ t: 'records', ref: 0, ops: [{ op: 'delete', collection: 'c', id: '1' }] })).toBeNull()
    expect(parseClientFrame({ t: 'move', ref: '1', documentId: 'd1', sectionId: 's1', before: null })).toBeNull()
  })

  it('refuses empty or ill-shaped work: no steps, no ops, a step that is not an object', () => {
    expect(parseClientFrame({ t: 'steps', documentId: 'd1', version: 0, steps: [] })).toBeNull()
    expect(parseClientFrame({ t: 'steps', documentId: 'd1', version: 0, steps: ['x'] })).toBeNull()
    expect(parseClientFrame({ t: 'records', ref: 1, ops: [] })).toBeNull()
    expect(parseClientFrame({ t: 'records', ref: 1, ops: [{ op: 'set', collection: 'c', id: '1' }] })).toBeNull()
    expect(parseClientFrame({ t: 'records', ref: 1, ops: [{ op: 'rename', collection: 'c', id: '1' }] })).toBeNull()
    expect(parseServerFrame({ t: 'steps', documentId: 'd1', version: 0, steps: [], clientIDs: [] })).toBeNull()
    expect(parseServerFrame({ t: 'steps', documentId: 'd1', version: 0, steps: [STEP], clientIDs: [] })).toBeNull()
  })

  it('refuses a move of a section before itself', () => {
    expect(parseClientFrame({ t: 'move', ref: 1, documentId: 'd1', sectionId: 's1', before: 's1' })).toBeNull()
  })

  it('refuses a place that half-names a position', () => {
    expect(parseClientFrame({ t: 'presence', documentId: null, version: 1, anchor: 1, head: 1 })).toBeNull()
    expect(parseClientFrame({ t: 'presence', documentId: 'd1', version: 1, anchor: 1, head: null })).toBeNull()
    expect(parseClientFrame({ t: 'presence', documentId: 'd1', version: null, anchor: 1, head: 1 })).toBeNull()
  })

  it('refuses an empty id or one longer than the limit, and a document listed twice', () => {
    const long = 'x'.repeat(SHARED_PROJECT_LIMITS.maxIdLength + 1)
    expect(parseClientFrame({ t: 'join', clientId: '', documents: [] })).toBeNull()
    expect(parseClientFrame({ t: 'join', clientId: long, documents: [] })).toBeNull()
    expect(parseClientFrame({ t: 'steps', documentId: long, version: 0, steps: [STEP] })).toBeNull()
    expect(
      parseClientFrame({ t: 'join', clientId: 'u1:a', documents: [{ documentId: 'd1', version: 0 }, { documentId: 'd1', version: 1 }] }),
    ).toBeNull()
  })

  it('refuses an unknown role, an unknown refusal, and a record that is not an object', () => {
    expect(parseServerFrame({ ...SERVER_FRAMES[0]!, role: 'admin' })).toBeNull()
    expect(parseServerFrame({ t: 'role', role: 'admin' })).toBeNull()
    expect(parseServerFrame({ t: 'role', role: 'editor', ref: 1 })).toBeNull()
    expect(parseServerFrame({ t: 'refused', reason: 'because' })).toBeNull()
    expect(parseServerFrame({ ...SERVER_FRAMES[0]!, collections: { comments: { c1: 'text' } } })).toBeNull()
    expect(parseServerFrame({ ...SERVER_FRAMES[0]!, collections: { comments: [] } })).toBeNull()
  })

  it('refuses a piece whose index is not inside its count', () => {
    expect(parseClientFrame({ t: 'piece', batch: 'b', index: 2, count: 2, chunk: '' })).toBeNull()
    expect(parseClientFrame({ t: 'piece', batch: 'b', index: 0, count: 0, chunk: '' })).toBeNull()
  })
})
