import { describe, expect, it } from 'vitest'
import {
  breathMarkPositionIssues,
  captureBreathMark,
  isValidBreathPosition,
  readBreathMarks,
  remapBreathMarks,
  type BreathMark,
} from './breathMarks'

describe('isValidBreathPosition', () => {
  it('accepts every grapheme boundary, including the two ends', () => {
    expect(isValidBreathPosition('hello', 0)).toBe(true)
    expect(isValidBreathPosition('hello', 3)).toBe(true)
    expect(isValidBreathPosition('hello', 5)).toBe(true)
  })
  it('refuses a position outside the body, or between graphemes', () => {
    expect(isValidBreathPosition('hello', -1)).toBe(false)
    expect(isValidBreathPosition('hello', 6)).toBe(false)
    expect(isValidBreathPosition('hello', 1.5)).toBe(false)
  })
  it('snaps to real grapheme boundaries for an emoji cluster', () => {
    const text = 'a👍b' // 👍 is a surrogate pair — two UTF-16 units, one grapheme
    expect(isValidBreathPosition(text, 1)).toBe(true)
    expect(isValidBreathPosition(text, 2)).toBe(false) // inside the surrogate pair
    expect(isValidBreathPosition(text, 3)).toBe(true)
  })
})

describe('captureBreathMark', () => {
  it('captures a point at a valid position', () => {
    expect(captureBreathMark('s1', 'hello world', 5, 'm1')).toEqual({
      id: 'm1',
      sectionId: 's1',
      position: 5,
    })
  })
  it('refuses a blank id, a blank section id, or an invalid position', () => {
    expect(captureBreathMark('s1', 'hello', 2, '')).toBeNull()
    expect(captureBreathMark('', 'hello', 2, 'm1')).toBeNull()
    expect(captureBreathMark('s1', 'hello', -1, 'm1')).toBeNull()
    expect(captureBreathMark('s1', 'hello', 99, 'm1')).toBeNull()
  })
})

describe('readBreathMarks', () => {
  const body = 'hello world'
  it('reads a well-formed list', () => {
    const value = [{ id: 'a', position: 0 }, { id: 'b', position: 5 }]
    expect(readBreathMarks(value, 's1', body)).toEqual([
      { id: 'a', sectionId: 's1', position: 0 },
      { id: 'b', sectionId: 's1', position: 5 },
    ])
  })
  it('reads defensively: not an array, a damaged entry, or an out-of-range position reads as none/dropped', () => {
    expect(readBreathMarks(undefined, 's1', body)).toEqual([])
    expect(readBreathMarks('nope', 's1', body)).toEqual([])
    expect(readBreathMarks([{ id: 'a', position: 99 }], 's1', body)).toEqual([])
    expect(readBreathMarks([{ position: 2 }], 's1', body)).toEqual([]) // no id
    expect(readBreathMarks([{ id: '', position: 2 }], 's1', body)).toEqual([])
    expect(readBreathMarks([{ id: 'a', position: '2' }], 's1', body)).toEqual([]) // wrong type
  })
  it('drops a duplicate id, keeping the first', () => {
    const value = [{ id: 'a', position: 0 }, { id: 'a', position: 5 }]
    expect(readBreathMarks(value, 's1', body)).toEqual([{ id: 'a', sectionId: 's1', position: 0 }])
  })
  it('sorts by position', () => {
    const value = [{ id: 'b', position: 5 }, { id: 'a', position: 0 }]
    expect(readBreathMarks(value, 's1', body).map((m) => m.id)).toEqual(['a', 'b'])
  })
})

describe('remapBreathMarks', () => {
  const mark = (id: string, position: number, sectionId = 's1'): BreathMark => ({ id, sectionId, position })

  it('returns the same list when the body did not change', () => {
    const marks = [mark('a', 3)]
    expect(remapBreathMarks(marks, 'hello world', 'hello world')).toEqual(marks)
  })
  it('returns nothing for an empty list', () => {
    expect(remapBreathMarks([], 'a', 'b')).toEqual([])
  })
  it('keeps a mark inside the untouched HEAD unchanged', () => {
    // "hello" is untouched; " world" -> " there" is the changed middle+tail.
    const marks = [mark('a', 3)] // inside "hel|lo"
    const next = remapBreathMarks(marks, 'hello world', 'hello there')
    expect(next).toEqual([mark('a', 3)])
  })
  it('shifts a mark inside the untouched TAIL by the length delta', () => {
    // before: "hi there!" after: "hello there!" — common tail " there!" (7 chars),
    // head "" (nothing in common at the very front differs immediately... use a
    // clearer case): insert 3 chars at the front.
    const before = 'go home now'
    const after = 'please go home now'
    const delta = after.length - before.length // 8
    const atTail = before.indexOf('home') // inside the untouched tail
    const marks = [mark('a', atTail)]
    const next = remapBreathMarks(marks, before, after)
    expect(next).toEqual([mark('a', atTail + delta)])
  })
  it('drops a mark that falls inside the CHANGED middle', () => {
    const before = 'the quick fox'
    const after = 'the slow fox'
    // position inside "quick", which is entirely rewritten
    const marks = [mark('a', before.indexOf('quick') + 2)]
    expect(remapBreathMarks(marks, before, after)).toEqual([])
  })
  it('keeps some and drops others in one pass', () => {
    const before = 'aaa BBB ccc'
    const after = 'aaa ccc'
    const keepHead = mark('head', 1) // inside "aaa" — untouched head
    const drop = mark('mid', 5) // inside "BBB " — the removed middle
    const marks = [keepHead, drop]
    const next = remapBreathMarks(marks, before, after)
    expect(next.map((m) => m.id)).toEqual(['head'])
  })
})

describe('breathMarkPositionIssues', () => {
  const sections = new Map([['s1', 'hello world']])

  it('finds nothing wrong with a clean list', () => {
    const marks: BreathMark[] = [{ id: 'a', sectionId: 's1', position: 3 }]
    expect(breathMarkPositionIssues(marks, sections)).toEqual([])
  })
  it('flags a duplicate id', () => {
    const marks: BreathMark[] = [
      { id: 'a', sectionId: 's1', position: 0 },
      { id: 'a', sectionId: 's1', position: 5 },
    ]
    expect(breathMarkPositionIssues(marks, sections)).toEqual([{ index: 1, reason: 'duplicate-id' }])
  })
  it('flags a mark whose section no longer exists', () => {
    const marks: BreathMark[] = [{ id: 'a', sectionId: 'gone', position: 0 }]
    expect(breathMarkPositionIssues(marks, sections)).toEqual([{ index: 0, reason: 'owner' }])
  })
  it('flags an out-of-range or non-grapheme position', () => {
    const marks: BreathMark[] = [{ id: 'a', sectionId: 's1', position: 99 }]
    expect(breathMarkPositionIssues(marks, sections)).toEqual([{ index: 0, reason: 'position' }])
  })
})
