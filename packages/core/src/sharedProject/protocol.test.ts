/**
 * THE GUARD ON THE PROTOCOL (G-1; ADR 0240 §1, D-1). A studio and the server each parse the
 * other's frames strictly (`frames.ts`, `hasExactlyKeys`) and build every document with one
 * schema (`canvasSchema.ts`), so any change to either, however small, breaks every studio still
 * open on the other version. This test holds a written snapshot of both: every node's name,
 * content, group, allowed marks and attributes with their defaults; every mark's name,
 * attributes and exclusions; and every frame's keys, as the parsers themselves answer them
 * (below). It also remembers each protocol ever spoken by the digest of its snapshot.
 *
 * WHEN THIS FAILS, the schema or a frame changed. Then:
 *  1. raise `SHARED_PROJECT_PROTOCOL` (`frames.ts`), always; and `CANVAS_SCHEMA_VERSION`
 *     (`canvasSchema.ts`) when the schema changed, with its upgrade in `CANVAS_UPGRADES`;
 *  2. write the new shape into `WRITTEN` below;
 *  3. add a line to `SPOKEN` for the new protocol with the digests the failure names. Never edit
 *     a line already there: a studio in the field speaks it.
 * The server deploys before the app (the rule beside `SHARED_PROJECT_PROTOCOL`).
 */
import { describe, expect, it } from 'vitest'
import { CANVAS_SCHEMA_VERSION, canvasSchema, upgradeCanvasJSON } from '../canvasSchema'
import {
  ACCESS_ENDED_CLOSE_CODE,
  MIN_SHARED_PROJECT_PROTOCOL,
  parseClientFrame,
  parseServerFrame,
  protocolAnswer,
  REFUSAL_REASONS,
  SERVER_BEHIND_CLOSE_CODE,
  SHARED_PROJECT_LIMITS,
  SHARED_PROJECT_PROTOCOL,
  UPDATE_REQUIRED_CLOSE_CODE,
  type ClientFrame,
  type ServerFrame,
} from './frames'
import { PROJECT_ROLES } from './roles'

// ---------------------------------------------------------------------------
// The shape, read from the code
// ---------------------------------------------------------------------------

function attrsOf(attrs: Readonly<Record<string, { default?: unknown; validate?: unknown }>> | undefined): Record<string, unknown> {
  const out: Record<string, unknown> = {}
  for (const [name, spec] of Object.entries(attrs ?? {})) {
    out[name] = {
      ...('default' in spec ? { default: spec.default } : { required: true }),
      ...(spec.validate === undefined ? {} : { validate: typeof spec.validate === 'string' ? spec.validate : 'a function' }),
    }
  }
  return out
}

/** Every node and mark of the schema, with what decides whether a document is valid. */
function schemaShape() {
  const nodes: Record<string, unknown> = {}
  canvasSchema.spec.nodes.forEach((name, spec) => {
    nodes[name] = {
      content: spec.content ?? null,
      group: spec.group ?? null,
      marks: spec.marks ?? null,
      inline: spec.inline ?? false,
      attrs: attrsOf(spec.attrs),
    }
  })
  const marks: Record<string, unknown> = {}
  canvasSchema.spec.marks.forEach((name, spec) => {
    marks[name] = { attrs: attrsOf(spec.attrs), excludes: spec.excludes ?? null }
  })
  return { topNode: canvasSchema.topNodeType.name, nodes, marks }
}

/** One example of every frame each side sends, every optional key present, so the types
 *  themselves make a new frame or a new key show up here. */
type Examples<F extends { t: string }> = { readonly [T in F['t']]: Required<Extract<F, { t: T }>> }

const STEP = { stepType: 'replace', from: 1, to: 1 }
const DOC = { type: 'doc', content: [] }

const CLIENT_EXAMPLES: Examples<ClientFrame> = {
  join: { t: 'join', clientId: 'u1:a', documents: [{ documentId: 'd1', version: 0 }] },
  steps: { t: 'steps', documentId: 'd1', version: 3, steps: [STEP], offline: { since: 2, steps: 1, kept: 'd1:v1' } },
  records: { t: 'records', ref: 1, ops: [{ op: 'set', collection: 'comments', id: 'u1:c', properties: { text: 'hi' } }] },
  move: { t: 'move', ref: 2, documentId: 'd1', sectionId: 's2', before: 's1' },
  'add-document': { t: 'add-document', ref: 4, documentId: 'd3', doc: DOC },
  presence: { t: 'presence', documentId: 'd1', version: 3, anchor: 5, head: 9, away: true },
  piece: { t: 'piece', batch: 'b1', index: 0, count: 2, chunk: '{"t":' },
}

const SERVER_EXAMPLES: Examples<ServerFrame> = {
  project: {
    t: 'project',
    colors: { u1: 0 },
    role: 'editor',
    ref: 0,
    seq: 7,
    collections: { comments: { 'u1:c': { text: 'hi' } } },
    documents: [{ documentId: 'd1', version: 3, doc: DOC }],
    limits: { somePages: true, until: 1_790_000_000_000, now: 1_789_000_000_000 },
  },
  steps: { t: 'steps', documentId: 'd1', version: 3, steps: [STEP], clientIDs: ['server'], move: { origin: 'u1:a', ref: 2 } },
  document: { t: 'document', documentId: 'd1', version: 3, doc: DOC },
  records: { t: 'records', seq: 8, by: 'u1', at: 1_790_000_000_000, origin: 'u1:a', ref: 1, ops: [{ op: 'delete', collection: 'comments', id: 'u1:c' }] },
  presence: {
    t: 'presence',
    people: [{ id: 'u1:a', userId: 'u1', name: 'Sam', animal: null, picture: 'https://lh3.googleusercontent.com/a/sam', away: false, color: 0, documentId: 'd1', version: 3, anchor: 5, head: 5 }],
  },
  role: { t: 'role', role: 'viewer' },
  requests: { t: 'requests', waiting: 2 },
  returned: { t: 'returned', documentId: 'd1', by: 'u1', name: 'Sam', before: { id: 9, at: 1_790_000_000_000, name: "Before Sam's offline changes" }, kept: 'd1:v1' },
  refused: { t: 'refused', reason: 'not-allowed', ref: 1, documentId: 'd1' },
  piece: { t: 'piece', batch: 'b1', index: 1, count: 2, chunk: '"x"}' },
}

type Json = unknown
type Path = readonly (string | number)[]

function at(value: Json, path: Path): Json {
  let here = value
  for (const part of path) here = (here as Record<string | number, Json>)[part]
  return here
}

function cloneWith(value: Json, path: Path, change: (object: Record<string, Json>) => void): Json {
  const copy = structuredClone(value)
  change(at(copy, path) as Record<string, Json>)
  return copy
}

function isObject(value: Json): value is Record<string, Json> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * A frame's keys as its parser answers them: at each object in the example, a key the parser
 * still accepts the frame without is optional (`?`), any other is required; an object that
 * takes a key it has never seen is open (a manuscript, a record's properties) and is not read
 * into. An array is read at its first item (`[]`).
 */
function keysOf(example: Json, parse: (value: unknown) => unknown): Record<string, string[] | 'open'> {
  const out: Record<string, string[] | 'open'> = {}
  const walk = (path: Path, label: string) => {
    const here = at(example, path)
    if (Array.isArray(here)) {
      if (here.length > 0) walk([...path, 0], `${label}[]`)
      return
    }
    if (!isObject(here)) return
    const sibling = Object.values(here)[0]
    if (parse(cloneWith(example, path, (object) => (object.__probe__ = structuredClone(sibling ?? null)))) !== null) {
      out[label || '.'] = 'open'
      return
    }
    out[label || '.'] = Object.keys(here)
      .map((key) => (parse(cloneWith(example, path, (object) => delete object[key])) !== null ? `${key}?` : key))
      .sort()
    for (const key of Object.keys(here)) walk([...path, key], label ? `${label}.${key}` : key)
  }
  expect(parse(example), JSON.stringify(example)).not.toBeNull()
  walk([], '')
  return out
}

function wireShape() {
  const frames = (examples: Record<string, Json>, parse: (value: unknown) => unknown) =>
    Object.fromEntries(Object.entries(examples).map(([t, example]) => [t, keysOf(example, parse)]))
  return {
    client: frames(CLIENT_EXAMPLES, parseClientFrame),
    server: frames(SERVER_EXAMPLES, parseServerFrame),
    refusalReasons: [...REFUSAL_REASONS].sort(),
    roles: [...PROJECT_ROLES].sort(),
    limits: { ...SHARED_PROJECT_LIMITS },
    closeCodes: { accessEnded: ACCESS_ENDED_CLOSE_CODE, updateRequired: UPDATE_REQUIRED_CLOSE_CODE, serverBehind: SERVER_BEHIND_CLOSE_CODE },
  }
}

/** JSON with every object's keys in order, so the digest is of what the shape says, not of
 *  the order the code happens to list it in. */
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical)
  if (!isObject(value)) return value
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, canonical(value[key])]),
  )
}

async function digest(value: unknown): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(canonical(value))))
  return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

// ---------------------------------------------------------------------------
// The shape as the current protocol has it, and every protocol spoken
// ---------------------------------------------------------------------------

const NO_ATTRS = {}
const VALUE_ATTR = { value: { default: '' } }

/** The schema and the wire as protocol `SHARED_PROJECT_PROTOCOL` has them (step 2 above). */
const WRITTEN = {
  schema: {
    topNode: 'doc',
    nodes: {
      doc: { content: 'title section+', group: null, marks: null, inline: false, attrs: NO_ATTRS },
      title: { content: 'inline*', group: null, marks: null, inline: false, attrs: NO_ATTRS },
      section: { content: 'heading paragraph+', group: null, marks: null, inline: false, attrs: { id: { default: '' }, role: { default: '' } } },
      heading: { content: 'inline*', group: null, marks: null, inline: false, attrs: { marker: { default: '' } } },
      paragraph: { content: 'inline*', group: null, marks: null, inline: false, attrs: { sep: { default: '\n\n' }, dir: { default: '' }, lang: { default: '' }, unchecked: { default: false }, split: { default: '' }, join: { default: '' } } },
      text: { content: null, group: 'inline', marks: null, inline: false, attrs: NO_ATTRS },
      hardBreak: { content: null, group: 'inline', marks: null, inline: true, attrs: NO_ATTRS },
    },
    marks: {
      bold: { attrs: NO_ATTRS, excludes: null },
      italic: { attrs: NO_ATTRS, excludes: null },
      underline: { attrs: NO_ATTRS, excludes: null },
      strikethrough: { attrs: NO_ATTRS, excludes: null },
      emphasis: { attrs: NO_ATTRS, excludes: null },
      highlight: { attrs: VALUE_ATTR, excludes: null },
      color: { attrs: VALUE_ATTR, excludes: null },
      insertion: { attrs: VALUE_ATTR, excludes: null },
      deletion: { attrs: VALUE_ATTR, excludes: null },
    },
  },
  wire: {
    client: {
      join: { '.': ['clientId', 'documents', 't'], 'documents[]': ['documentId', 'version'] },
      steps: { '.': ['documentId', 'offline?', 'steps', 't', 'version'], 'steps[]': 'open', offline: ['kept', 'since', 'steps'] },
      records: { '.': ['ops', 'ref', 't'], 'ops[]': ['collection', 'id', 'op', 'properties'], 'ops[].properties': 'open' },
      move: { '.': ['before', 'documentId', 'ref', 'sectionId', 't'] },
      'add-document': { '.': ['doc', 'documentId', 'ref', 't'], doc: 'open' },
      presence: { '.': ['anchor', 'away?', 'documentId', 'head', 't', 'version'] },
      piece: { '.': ['batch', 'chunk', 'count', 'index', 't'] },
    },
    server: {
      project: {
        '.': ['collections', 'colors', 'documents', 'limits?', 'ref', 'role', 'seq', 't'],
        collections: 'open',
        colors: 'open',
        'documents[]': ['doc', 'documentId', 'version'],
        'documents[].doc': 'open',
        limits: ['now', 'somePages', 'until'],
      },
      steps: { '.': ['clientIDs', 'documentId', 'move?', 'steps', 't', 'version'], 'steps[]': 'open', move: ['origin', 'ref'] },
      document: { '.': ['doc', 'documentId', 't', 'version'], doc: 'open' },
      records: { '.': ['at', 'by', 'ops', 'origin', 'ref', 'seq', 't'], 'ops[]': ['collection', 'id', 'op'] },
      presence: { '.': ['people', 't'], 'people[]': ['anchor', 'animal', 'away', 'color', 'documentId', 'head', 'id', 'name', 'picture', 'userId', 'version'] },
      role: { '.': ['role', 't'] },
      requests: { '.': ['t', 'waiting'] },
      returned: { '.': ['before', 'by', 'documentId', 'kept', 'name', 't'], before: ['at', 'id', 'name'] },
      refused: { '.': ['documentId?', 'reason', 'ref?', 't'] },
      piece: { '.': ['batch', 'chunk', 'count', 'index', 't'] },
    },
    refusalReasons: ['bad-frame', 'exists', 'gone', 'no-project', 'not-allowed', 'storage-full', 'too-large'],
    roles: ['commenter', 'editor', 'owner', 'viewer'],
    limits: { maxWireFrameBytes: 1_048_576, maxJoinedFrameBytes: 16_777_216, maxStepHistory: 10_000, maxIdLength: 200 },
    closeCodes: { accessEnded: 4403, updateRequired: 4426, serverBehind: 4503 },
  },
}

/** Every protocol a studio has spoken, oldest first, by the digests of its shape (step 3
 *  above). Append; never edit a line. */
const SPOKEN: readonly { readonly protocol: number; readonly schemaVersion: number; readonly schema: string; readonly wire: string }[] = [
  { protocol: 1, schemaVersion: 1, schema: '5394202f2605566c2844719694ceffe1f5471f721c8c7bffc54fcc70692c8603', wire: 'eba03d043c5bcab5e1e35e2d4d812c583a852aea56f7c3bfc22e9f093d2c439c' },
  // The same shape; a record never takes text typed at its edge, on every copy (ADR 0245 §5).
  { protocol: 2, schemaVersion: 1, schema: '5394202f2605566c2844719694ceffe1f5471f721c8c7bffc54fcc70692c8603', wire: 'eba03d043c5bcab5e1e35e2d4d812c583a852aea56f7c3bfc22e9f093d2c439c' },
  // Each person here says the anonymous animal they show as (S-13, ADR 0236 §2a).
  { protocol: 3, schemaVersion: 1, schema: '5394202f2605566c2844719694ceffe1f5471f721c8c7bffc54fcc70692c8603', wire: '4a7d7ec103bb1962d57dd13abefd838f88d0f61e29bffd2d90bc94f04caaa746' },
  // Each person's profile picture and whether they are away, and how many requests wait (S-16, ADR 0236 §6).
  { protocol: 4, schemaVersion: 1, schema: '5394202f2605566c2844719694ceffe1f5471f721c8c7bffc54fcc70692c8603', wire: '028c0ed9f370d6a8526518d97eb12397f2b406a794b3d956c96a15dd1246e027' },
  // Suggestions (S-17): the insertion and deletion marks, a paragraph's split and join, and
  // each person's colour in the join's answer.
  { protocol: 5, schemaVersion: 2, schema: 'd0e4c6dd4e95aa38a2a48ad57218a9e99b4f1b2d58364dd08336935a70478dc0', wire: 'a4f70e752a37d49e3895a19a4cc849c61442917200e475d6095a9d020c87ccc8' },
  // Which Arabic a paragraph is in, and "Do not check" (VD-18).
  { protocol: 6, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'a4f70e752a37d49e3895a19a4cc849c61442917200e475d6095a9d020c87ccc8' },
  // Which steps were made with the connection down, and the page kept when they took out
  // somebody else's words (C9-1, ADR 0259).
  { protocol: 7, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'afe515915949e0b2ba3c20f237cff65b79172742428a26fcdb653c8e1f803892' },
  // The same shape; a link names a material of the project, whichever page stores it (C9-2, ADR 0259).
  { protocol: 8, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'afe515915949e0b2ba3c20f237cff65b79172742428a26fcdb653c8e1f803892' },
  // The same shape; a section holds lines with other takes, which a copy on 8 would drop (SU-1, ADR 0262).
  { protocol: 9, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'afe515915949e0b2ba3c20f237cff65b79172742428a26fcdb653c8e1f803892' },
  // The same shape; a section holds passages linked to facts, which a copy on 9 would drop (C9-6, ADR 0259).
  { protocol: 10, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'afe515915949e0b2ba3c20f237cff65b79172742428a26fcdb653c8e1f803892' },
  { protocol: 11, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'afe515915949e0b2ba3c20f237cff65b79172742428a26fcdb653c8e1f803892' },
  // The same shape; two collections more, which a server on 11 refuses (C9-11, ADR 0259).
  { protocol: 12, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'afe515915949e0b2ba3c20f237cff65b79172742428a26fcdb653c8e1f803892' },
  // Somebody may have some of the pages, or the project until a day: the join's answer says so (C9-12, ADR 0259).
  { protocol: 13, schemaVersion: 3, schema: 'c2c4f9b5865234c1a409e9ed79eaee03593a3c5e811947e0b6c578d93056c6e6', wire: 'a1af69140c496a7b33fdaf2269f12d06d263a67b6cca86a3dc61a0a22a500b00' },
]

describe('the protocol (G-1): a change to the schema or a frame is a new protocol', () => {
  it('holds whole numbers, the oldest protocol the server serves never above the current', () => {
    for (const value of [SHARED_PROJECT_PROTOCOL, MIN_SHARED_PROJECT_PROTOCOL, CANVAS_SCHEMA_VERSION]) {
      expect(Number.isSafeInteger(value) && value >= 1, String(value)).toBe(true)
    }
    expect(MIN_SHARED_PROJECT_PROTOCOL).toBeLessThanOrEqual(SHARED_PROJECT_PROTOCOL)
  })

  it('reads the schema and every frame as written for the current protocol', () => {
    // A difference here is a change to the schema or the wire: see the file head.
    expect(schemaShape()).toEqual(WRITTEN.schema)
    expect(wireShape()).toEqual(WRITTEN.wire)
  })

  it('remembers every protocol spoken, and the current one is the last', async () => {
    const current = {
      protocol: SHARED_PROJECT_PROTOCOL,
      schemaVersion: CANVAS_SCHEMA_VERSION,
      schema: await digest(WRITTEN.schema),
      wire: await digest(WRITTEN.wire),
    }
    // When the shape changed and this fails: raise the numbers and append `current` to SPOKEN.
    expect(SPOKEN.at(-1), `the line for the current protocol: ${JSON.stringify(current)}`).toEqual(current)
    SPOKEN.forEach((line, index) => {
      expect(line.protocol).toBe(index + 1)
      const before = SPOKEN[index - 1]
      if (!before) return
      // A schema that changed is a new schema version; one that did not keeps its version.
      if (line.schema === before.schema) expect(line.schemaVersion).toBe(before.schemaVersion)
      else expect(line.schemaVersion).toBeGreaterThan(before.schemaVersion)
    })
  })

  it('has an upgrade for every schema version up to the current one', () => {
    const json = canvasSchema
      .node('doc', null, [
        canvasSchema.node('title'),
        canvasSchema.node('section', { id: 's1' }, [canvasSchema.node('heading'), canvasSchema.node('paragraph')]),
      ])
      .toJSON() as unknown
    for (let version = 1; version <= CANVAS_SCHEMA_VERSION; version += 1) {
      expect(() => canvasSchema.nodeFromJSON(upgradeCanvasJSON(json, version)).check()).not.toThrow()
    }
  })

  it('serves a studio that says the current protocol, and refuses one older or newer', () => {
    expect(protocolAnswer(String(SHARED_PROJECT_PROTOCOL))).toBe('serve')
    // One that says none speaks 1, which the server stopped serving at 2 (ADR 0245 §5): a copy
    // on 1 would keep growing records at their edge for everyone.
    expect(protocolAnswer(null)).toBe(protocolAnswer('1'))
    expect(protocolAnswer('1')).toBe('update-required')
    // And from 5 (S-17) a studio that cannot read a suggestion is told to update.
    // and from 6 (VD-18) one that would drop which Arabic a paragraph is in, and from 8 (C9-2) one
    // that shows a link to a material another page stores as one whose material is gone, and from 9
    // (SU-1) one that would drop a line's other takes, and from 10 (C9-6) which words rest on a fact,
    // and from 11 (C9-8) the usual words under those that stand until a day.
    // One on 11 loses nothing in a project that holds what went out (C9-11), so it is still served.
    expect(MIN_SHARED_PROJECT_PROTOCOL).toBe(11)
    expect(protocolAnswer('11')).toBe('serve')
    expect(protocolAnswer('10')).toBe('update-required')
    expect(protocolAnswer('9')).toBe('update-required')
    expect(protocolAnswer('8')).toBe('update-required')
    expect(protocolAnswer('7')).toBe('update-required')
    expect(protocolAnswer('4')).toBe('update-required')
    expect(protocolAnswer('5')).toBe('update-required')
    expect(protocolAnswer(String(MIN_SHARED_PROJECT_PROTOCOL - 1))).toBe('update-required')
    expect(protocolAnswer(String(SHARED_PROJECT_PROTOCOL + 1))).toBe('server-behind')
    for (const bad of ['', 'one', '-1', '1.5', '1e3', ' 1']) expect(protocolAnswer(bad), bad).toBe('bad')
  })
})
