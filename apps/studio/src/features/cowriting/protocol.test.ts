import { describe, expect, it } from 'vitest'
import {
  decodeCoWritingFrame,
  encodeCoWritingFrame,
  parseCoWritingFrame,
  type CoWritingFrame,
} from './protocol'

const FRAMES: CoWritingFrame[] = [
  { t: 'hello', peer: 'p1', name: 'Amal', colorIndex: 2, isHost: true },
  { t: 'need-doc' },
  { t: 'doc', epoch: 1, version: 3, doc: { type: 'doc', content: [] } },
  { t: 'doc', epoch: 1, version: 3, doc: { type: 'doc', content: [] }, to: 'p2' },
  { t: 'steps', epoch: 1, version: 3, clientID: 42, steps: [{ stepType: 'replace' }] },
  { t: 'confirmed', epoch: 1, version: 3, steps: [{ stepType: 'replace' }], clientIDs: [42] },
  { t: 'presence', peer: 'p1', version: 3, anchor: 5, head: 9 },
  { t: 'presence', peer: 'p1', version: 0, anchor: null, head: null },
]

describe('parseCoWritingFrame — round trips every real shape', () => {
  for (const frame of FRAMES) {
    it(`round-trips a ${frame.t} frame`, () => {
      expect(parseCoWritingFrame(JSON.parse(JSON.stringify(frame)) as unknown)).toEqual(frame)
    })
  }
})

describe('parseCoWritingFrame — fails closed on junk', () => {
  it('rejects non-objects, arrays, and unknown t', () => {
    expect(parseCoWritingFrame(null)).toBeNull()
    expect(parseCoWritingFrame('hello')).toBeNull()
    expect(parseCoWritingFrame([])).toBeNull()
    expect(parseCoWritingFrame({ t: 'not-a-real-frame' })).toBeNull()
    expect(parseCoWritingFrame({})).toBeNull()
  })

  it('rejects a hello with a missing or extra field', () => {
    expect(parseCoWritingFrame({ t: 'hello', peer: 'p1', name: 'A', colorIndex: 0 })).toBeNull()
    expect(
      parseCoWritingFrame({ t: 'hello', peer: 'p1', name: 'A', colorIndex: 0, isHost: false, extra: 1 }),
    ).toBeNull()
    expect(parseCoWritingFrame({ t: 'hello', peer: '', name: 'A', colorIndex: 0, isHost: false })).toBeNull()
  })

  it('rejects a need-doc carrying any field at all', () => {
    expect(parseCoWritingFrame({ t: 'need-doc', extra: true })).toBeNull()
  })

  it('rejects a doc frame with a bad `to`, or a non-number version', () => {
    expect(parseCoWritingFrame({ t: 'doc', epoch: 1, version: 'x', doc: {} })).toBeNull()
    expect(parseCoWritingFrame({ t: 'doc', epoch: 1, version: 1, doc: {}, to: '' })).toBeNull()
    expect(parseCoWritingFrame({ t: 'doc', epoch: 1, version: 1, doc: {}, to: 7 })).toBeNull()
  })

  it('rejects steps whose `steps` is not an array, or a non-numeric clientID', () => {
    expect(parseCoWritingFrame({ t: 'steps', epoch: 1, version: 1, clientID: 1, steps: 'nope' })).toBeNull()
    expect(parseCoWritingFrame({ t: 'steps', epoch: 1, version: 1, clientID: '1', steps: [] })).toBeNull()
  })

  it('rejects confirmed when steps and clientIDs disagree in length', () => {
    expect(
      parseCoWritingFrame({ t: 'confirmed', epoch: 1, version: 1, steps: [{}, {}], clientIDs: [1] }),
    ).toBeNull()
  })

  it('rejects presence with a non-number, non-null anchor/head', () => {
    expect(parseCoWritingFrame({ t: 'presence', peer: 'p1', version: 0, anchor: 'x', head: 1 })).toBeNull()
    expect(parseCoWritingFrame({ t: 'presence', peer: '', version: 0, anchor: 1, head: 1 })).toBeNull()
  })
})

describe('encodeCoWritingFrame / decodeCoWritingFrame — the wire’s own bytes', () => {
  it('encodes to UTF-8 JSON and decodes back to the same frame', () => {
    for (const frame of FRAMES) {
      const bytes = encodeCoWritingFrame(frame)
      expect(decodeCoWritingFrame(bytes)).toEqual(frame)
    }
  })

  it('decodes junk bytes as null rather than throwing', () => {
    expect(decodeCoWritingFrame(new TextEncoder().encode('not json'))).toBeNull()
    expect(decodeCoWritingFrame(new Uint8Array([0xff, 0xfe, 0x00]))).toBeNull()
  })
})
