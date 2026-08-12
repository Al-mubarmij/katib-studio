import { describe, expect, it } from 'vitest'
import { blocksWithIds, splitBlocks, type AnchorBlock } from './anchor'

/** A deterministic id source for tests: m1, m2, m3, … in call order. */
function counter(prefix = 'm'): () => string {
  let n = 0
  return () => `${prefix}${(n += 1)}`
}

describe('splitBlocks', () => {
  it('splits a body into paragraphs on blank lines', () => {
    expect(splitBlocks('First para.\n\nSecond para.\n\nThird.')).toEqual([
      'First para.',
      'Second para.',
      'Third.',
    ])
  })

  it('treats a single newline as a soft break, keeping one paragraph', () => {
    expect(splitBlocks('line one\nline two')).toEqual(['line one\nline two'])
  })

  it('trims each paragraph', () => {
    expect(splitBlocks('  padded  \n\n\ttabbed\t')).toEqual(['padded', 'tabbed'])
  })

  it('collapses runs of blank lines and a whitespace-only line into one boundary', () => {
    expect(splitBlocks('a\n\n\n\nb\n   \nc')).toEqual(['a', 'b', 'c'])
  })

  it('drops leading and trailing blank lines (no empty blocks)', () => {
    expect(splitBlocks('\n\nonly\n\n')).toEqual(['only'])
  })

  it('normalizes CRLF and CR line endings before splitting', () => {
    expect(splitBlocks('a\r\n\r\nb')).toEqual(['a', 'b'])
    expect(splitBlocks('a\r\rb')).toEqual(['a', 'b'])
  })

  it('returns an empty list for an empty or all-whitespace body', () => {
    expect(splitBlocks('')).toEqual([])
    expect(splitBlocks('   \n\n  \t ')).toEqual([])
  })
})

describe('blocksWithIds', () => {
  it('mints one id per paragraph, in reading order', () => {
    const blocks = blocksWithIds('alpha\n\nbeta\n\ngamma', counter())
    expect(blocks).toEqual<AnchorBlock[]>([
      { id: 'm1', text: 'alpha' },
      { id: 'm2', text: 'beta' },
      { id: 'm3', text: 'gamma' },
    ])
  })

  it('mints nothing for an empty body', () => {
    const mint = counter()
    expect(blocksWithIds('', mint)).toEqual([])
    // The mint source was never called.
    expect(mint()).toBe('m1')
  })

  it('is deterministic: same body + same mint sequence → same ids', () => {
    expect(blocksWithIds('one\n\ntwo', counter())).toEqual(blocksWithIds('one\n\ntwo', counter()))
  })
})
