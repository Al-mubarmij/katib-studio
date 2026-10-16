import { describe, expect, it } from 'vitest'
import { decodeClientFrame, decodeServerFrame, encodeFrame, parseClientFrame, type ServerFrame } from './frames'
import { PieceJoiner, PiecesTooLargeError, readWireText, toWireTexts } from './pieces'

const bytes = (text: string) => new TextEncoder().encode(text).length

/** A project frame holding a long document of mixed Arabic, English and emoji. */
function bigProject(characters: number): ServerFrame {
  const unit = 'كتب الكاتب "quoted" \\ back 🙂 نص. '
  const text = unit.repeat(Math.ceil(characters / unit.length)).slice(0, characters)
  return {
    t: 'project',
    colors: {},
    role: 'editor',
    ref: 0,
    seq: 0,
    collections: { materials: { m1: { text } } },
    documents: [],
  }
}

describe('pieces', () => {
  it('sends a frame that fits as it is', () => {
    const frame: ServerFrame = { t: 'refused', reason: 'gone', ref: 3 }
    expect(toWireTexts(frame, 1024)).toEqual([encodeFrame(frame)])
  })

  it('splits a frame too large into pieces that each fit, and joins them back exactly', () => {
    const frame = bigProject(20_000)
    const max = 4096
    const texts = toWireTexts(frame, max)
    expect(texts.length).toBeGreaterThan(1)
    for (const text of texts) expect(bytes(text)).toBeLessThanOrEqual(max)

    const joiner = new PieceJoiner()
    const results = texts.map((text) => readWireText(text, joiner, decodeServerFrame))
    expect(results.slice(0, -1).every((result) => result !== null && 'pending' in result)).toBe(true)
    expect(results.at(-1)).toEqual({ frame })
  })

  it('joins pieces that arrive in any order', () => {
    const frame = bigProject(9_000)
    const texts = toWireTexts(frame, 2048).reverse()
    const joiner = new PieceJoiner()
    let last: ReturnType<typeof readWireText> = null
    for (const text of texts) last = readWireText(text, joiner, decodeServerFrame)
    expect(last).toEqual({ frame })
  })

  it('never cuts a character in two at a seam', () => {
    const frame = bigProject(30_000)
    for (const max of [700, 1001, 3333]) {
      const joiner = new PieceJoiner()
      let last: ReturnType<typeof readWireText> = null
      for (const text of toWireTexts(frame, max)) last = readWireText(text, joiner, decodeServerFrame)
      expect(last).toEqual({ frame })
    }
  })

  it('refuses to hold more than its limit, so a sender cannot fill the server with pieces', () => {
    const texts = toWireTexts(bigProject(10_000), 1024)
    const joiner = new PieceJoiner(4_000)
    expect(() => {
      for (const text of texts) readWireText(text, joiner, decodeServerFrame)
    }).toThrow(PiecesTooLargeError)
  })

  it('refuses pieces that join into something that is not a frame, or into another piece', () => {
    const joiner = new PieceJoiner()
    const piece = (chunk: string) => encodeFrame({ t: 'piece', batch: 'b', index: 0, count: 1, chunk })
    expect(readWireText(piece('{"t":"nothing"}'), joiner, decodeClientFrame)).toBeNull()
    expect(readWireText(piece(encodeFrame({ t: 'piece', batch: 'c', index: 0, count: 1, chunk: '{}' })), joiner, decodeClientFrame)).toBeNull()
    expect(parseClientFrame({ t: 'piece', batch: 'b', index: 0, count: 1, chunk: 3 })).toBeNull()
  })
})
