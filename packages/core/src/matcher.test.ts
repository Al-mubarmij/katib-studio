import { describe, expect, it } from 'vitest'
import { reanchorBlocks, similarity, SIMILARITY_THRESHOLD } from './matcher'
import { type AnchorBlock } from './anchor'

/** A deterministic id source for tests: fresh1, fresh2, … in call order. */
function counter(prefix = 'fresh'): () => string {
  let n = 0
  return () => `${prefix}${(n += 1)}`
}

describe('similarity (Sørensen–Dice on character bigrams)', () => {
  it('scores identical text 1 and case/whitespace-insensitively', () => {
    expect(similarity('Hello there', 'Hello there')).toBe(1)
    expect(similarity('Hello   There', 'hello there')).toBe(1)
  })

  it('scores a light typo edit above the threshold and a rewrite below it', () => {
    const original = 'The quick brown fox jumps over the lazy dog.'
    expect(similarity(original, 'The quick brown fox jumps over the lazy dogs.')).toBeGreaterThan(
      SIMILARITY_THRESHOLD,
    )
    expect(similarity(original, 'Weather patterns shifted across the northern coast.')).toBeLessThan(
      SIMILARITY_THRESHOLD,
    )
  })

  it('scores unrelated short strings 0', () => {
    expect(similarity('ab', 'zy')).toBe(0)
  })
})

describe('reanchorBlocks', () => {
  it('(a) EXACT — identical paragraphs keep their ids; nothing is lost', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'The opening line.' },
      { id: 'b', text: 'The closing line.' },
    ]
    const { blocks, lost } = reanchorBlocks(previous, 'The opening line.\n\nThe closing line.', counter())
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'a', text: 'The opening line.' },
      { id: 'b', text: 'The closing line.' },
    ])
    expect(lost).toEqual([])
  })

  it('(b) SIMILARITY — a small typo edit keeps the id (no mint, nothing lost)', () => {
    const previous: AnchorBlock[] = [{ id: 'a', text: 'The quick brown fox jumps over the lazy dog.' }]
    const mint = counter()
    const { blocks, lost } = reanchorBlocks(
      previous,
      'The quick brown fox jumps over the lazy dogs.',
      mint,
    )
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'a', text: 'The quick brown fox jumps over the lazy dogs.' },
    ])
    expect(lost).toEqual([])
    expect(mint()).toBe('fresh1') // the mint source was never consumed
  })

  it('(c) MINT — a wholesale rewrite mints a fresh id and reports the old block as lost', () => {
    const previous: AnchorBlock[] = [{ id: 'a', text: 'The quick brown fox jumps over the lazy dog.' }]
    const { blocks, lost } = reanchorBlocks(
      previous,
      'Weather patterns shifted across the northern coast.',
      counter(),
    )
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'fresh1', text: 'Weather patterns shifted across the northern coast.' },
    ])
    // Never silent: the detached block is handed back for a re-pin prompt.
    expect(lost).toEqual<AnchorBlock[]>([{ id: 'a', text: 'The quick brown fox jumps over the lazy dog.' }])
  })

  it('REORDER — ids follow their text, nothing lost', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'Alpha.' },
      { id: 'b', text: 'Beta.' },
      { id: 'c', text: 'Gamma.' },
    ]
    const { blocks, lost } = reanchorBlocks(previous, 'Gamma.\n\nAlpha.\n\nBeta.', counter())
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'c', text: 'Gamma.' },
      { id: 'a', text: 'Alpha.' },
      { id: 'b', text: 'Beta.' },
    ])
    expect(lost).toEqual([])
  })

  it('SPLIT — one paragraph becomes two: the closer half keeps the id, the other mints', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'The quick brown fox jumps over the lazy dog near the river bank.' },
    ]
    const { blocks, lost } = reanchorBlocks(
      previous,
      'The quick brown fox jumps over the lazy dog.\n\nnear the river bank.',
      counter(),
    )
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'a', text: 'The quick brown fox jumps over the lazy dog.' },
      { id: 'fresh1', text: 'near the river bank.' },
    ])
    expect(lost).toEqual([]) // a's id was reused, so it is not lost
  })

  it('MERGE — two paragraphs become one: the closer old block keeps its id, the other is lost', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'The council debated the new water policy for hours on end.' },
      { id: 'b', text: 'Rain fell.' },
    ]
    const merged = 'The council debated the new water policy for hours on end. Rain fell.'
    const { blocks, lost } = reanchorBlocks(previous, merged, counter())
    expect(blocks).toEqual<AnchorBlock[]>([{ id: 'a', text: merged }])
    expect(lost).toEqual<AnchorBlock[]>([{ id: 'b', text: 'Rain fell.' }])
  })

  it('EMPTY PREVIOUS — every paragraph mints; nothing is lost', () => {
    const { blocks, lost } = reanchorBlocks([], 'one\n\ntwo', counter())
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'fresh1', text: 'one' },
      { id: 'fresh2', text: 'two' },
    ])
    expect(lost).toEqual([])
  })

  it('EMPTY NEXT — no blocks; every previous block is lost', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'x' },
      { id: 'b', text: 'y' },
    ]
    const { blocks, lost } = reanchorBlocks(previous, '', counter())
    expect(blocks).toEqual([])
    expect(lost).toEqual(previous)
  })

  it('DUPLICATES — identical repeated paragraphs pair one-to-one by reading order', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'Repeat.' },
      { id: 'b', text: 'Repeat.' },
    ]
    const { blocks, lost } = reanchorBlocks(previous, 'Repeat.\n\nRepeat.', counter())
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'a', text: 'Repeat.' },
      { id: 'b', text: 'Repeat.' },
    ])
    expect(lost).toEqual([])
  })

  it('is DETERMINISTIC — same inputs and same mint sequence produce the same result', () => {
    const previous: AnchorBlock[] = [
      { id: 'a', text: 'Alpha paragraph stays.' },
      { id: 'b', text: 'Beta paragraph gets rewritten entirely into something else.' },
    ]
    const next = 'Alpha paragraph stays.\n\nAn entirely fresh thought with no overlap whatsoever.'
    expect(reanchorBlocks(previous, next, counter())).toEqual(reanchorBlocks(previous, next, counter()))
  })

  it('is PURE — it does not mutate the previous blocks', () => {
    const previous: AnchorBlock[] = [{ id: 'a', text: 'untouched' }]
    const snapshot = JSON.stringify(previous)
    reanchorBlocks(previous, 'something completely different here', counter())
    expect(JSON.stringify(previous)).toBe(snapshot)
  })
})
