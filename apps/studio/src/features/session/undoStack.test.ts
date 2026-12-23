import { describe, expect, it } from 'vitest'
import {
  emptyUndoStack,
  recordEdit,
  redo,
  undo,
  UNDO_COALESCE_MS,
  UNDO_LIMIT,
  type UndoStack,
} from './undoStack'

// The stack is generic, so the tests use plain strings as "documents" — the same
// identity-based behaviour as the real immutable document snapshots, easier to read.
const empty = () => emptyUndoStack<string>()

/** Record a run of edits, each `gap` ms after the last, all against the same key. */
function typeRun(
  stack: UndoStack<string>,
  values: string[],
  key: string | undefined,
  startAt: number,
  gap: number,
): UndoStack<string> {
  let cur = stack
  values.forEach((value, i) => {
    cur = recordEdit(cur, value, { coalesceKey: key, at: startAt + i * gap })
  })
  return cur
}

const canUndo = (stack: UndoStack<unknown>) => stack.past.length > 0
const canRedo = (stack: UndoStack<unknown>) => stack.future.length > 0

describe('emptyUndoStack', () => {
  it('starts with nothing to undo or redo', () => {
    const s = empty()
    expect(s.past).toEqual([])
    expect(s.future).toEqual([])
    expect(canUndo(s)).toBe(false)
    expect(canRedo(s)).toBe(false)
  })

  it('makes undo and redo a no-op that reports null', () => {
    expect(undo(empty(), 'now')).toBeNull()
    expect(redo(empty(), 'now')).toBeNull()
  })

  it('is what a reset returns — a populated stack is replaced, not mutated', () => {
    const used = recordEdit(recordEdit(empty(), 'a', { at: 0 }), 'b', { at: 5000 })
    const reset = emptyUndoStack<string>()
    expect(canUndo(reset)).toBe(false)
    expect(canRedo(reset)).toBe(false)
    expect(used.past).toEqual(['a', 'b']) // the old one is untouched
  })
})

describe('recordEdit', () => {
  it('pushes the BEFORE snapshot, so undo brings back the earlier text', () => {
    const s = recordEdit(empty(), 'before', { at: 0 })
    expect(s.past).toEqual(['before'])
    expect(canUndo(s)).toBe(true)
  })

  it('never mutates the stack it was given', () => {
    const first = recordEdit(empty(), 'a', { at: 0 })
    const second = recordEdit(first, 'b', { at: 5000 })
    expect(first.past).toEqual(['a'])
    expect(second.past).toEqual(['a', 'b'])
    expect(second).not.toBe(first)
  })

  it('always cuts a step for the very first edit, even a keyed one', () => {
    const s = recordEdit(empty(), 'a', { coalesceKey: 'section:1:body', at: 0 })
    expect(s.past).toEqual(['a'])
  })
})

describe('recordEdit — coalescing', () => {
  it('folds rapid typing in one field into a single step', () => {
    // Five keystrokes, 100ms apart, all in the same section body.
    const s = typeRun(empty(), ['', 'H', 'He', 'Hel', 'Hell'], 'section:1:body', 0, 100)
    expect(s.past).toEqual(['']) // one step: the field as it was before the run
    expect(s.past).toHaveLength(1)
  })

  it('keeps merging across a long run as long as each pause is short', () => {
    // Total span 2100ms — far past the window — but no single gap exceeds it.
    const s = typeRun(empty(), ['a', 'b', 'c', 'd'], 'section:1:body', 0, 700)
    expect(s.past).toEqual(['a'])
  })

  it('cuts a new step when the writer pauses longer than the window', () => {
    let s = recordEdit(empty(), 'a', { coalesceKey: 'section:1:body', at: 0 })
    s = recordEdit(s, 'ab', { coalesceKey: 'section:1:body', at: UNDO_COALESCE_MS + 1 })
    expect(s.past).toEqual(['a', 'ab'])
  })

  it('merges an edit landing exactly on the window boundary', () => {
    let s = recordEdit(empty(), 'a', { coalesceKey: 'section:1:body', at: 0 })
    s = recordEdit(s, 'ab', { coalesceKey: 'section:1:body', at: UNDO_COALESCE_MS })
    expect(s.past).toEqual(['a'])
  })

  it('cuts a new step when the writer moves to a different field', () => {
    let s = recordEdit(empty(), 'a', { coalesceKey: 'section:1:body', at: 0 })
    s = recordEdit(s, 'b', { coalesceKey: 'section:2:body', at: 50 })
    s = recordEdit(s, 'c', { coalesceKey: 'section:2:title', at: 100 })
    expect(s.past).toEqual(['a', 'b', 'c'])
  })

  it('gives every structural edit its own step, however fast they arrive', () => {
    let s = recordEdit(empty(), 'a', { at: 0 })
    s = recordEdit(s, 'b', { at: 1 })
    s = recordEdit(s, 'c', { at: 2 })
    expect(s.past).toEqual(['a', 'b', 'c'])
  })

  it('does not let a structural edit swallow, or be swallowed by, a typing run', () => {
    let s = recordEdit(empty(), 'a', { coalesceKey: 'section:1:body', at: 0 })
    s = recordEdit(s, 'ab', { coalesceKey: 'section:1:body', at: 50 }) // merges
    s = recordEdit(s, 'abc', { at: 100 }) // structural: its own step
    s = recordEdit(s, 'abc!', { coalesceKey: 'section:1:body', at: 150 }) // fresh run
    expect(s.past).toEqual(['a', 'abc', 'abc!'])
  })

  it('honours a caller-supplied window', () => {
    let s = recordEdit(empty(), 'a', { coalesceKey: 'k', at: 0, windowMs: 10 })
    s = recordEdit(s, 'b', { coalesceKey: 'k', at: 20, windowMs: 10 })
    expect(s.past).toEqual(['a', 'b'])
  })
})

describe('recordEdit — the cap', () => {
  it('drops the oldest step once history is full', () => {
    let s = empty()
    for (let i = 0; i < 5; i += 1) s = recordEdit(s, `step-${i}`, { at: i * 5000, limit: 3 })
    expect(s.past).toEqual(['step-2', 'step-3', 'step-4'])
  })

  it('defaults to UNDO_LIMIT steps', () => {
    let s = empty()
    for (let i = 0; i < UNDO_LIMIT + 10; i += 1) s = recordEdit(s, `step-${i}`, { at: i * 5000 })
    expect(s.past).toHaveLength(UNDO_LIMIT)
    expect(s.past[0]).toBe('step-10')
  })

  it('does not count coalesced keystrokes against the cap', () => {
    const s = typeRun(empty(), ['a', 'b', 'c', 'd', 'e'], 'k', 0, 100)
    expect(s.past).toHaveLength(1)
  })
})

describe('undo / redo', () => {
  it('goes back to the previous snapshot and offers the current one forward', () => {
    const s = recordEdit(empty(), 'first', { at: 0 })
    const back = undo(s, 'second')
    expect(back?.value).toBe('first')
    expect(back?.stack.past).toEqual([])
    expect(back?.stack.future).toEqual(['second'])
    expect(canRedo(back!.stack)).toBe(true)
  })

  it('puts the step back on redo', () => {
    const s = recordEdit(empty(), 'first', { at: 0 })
    const back = undo(s, 'second')!
    const forward = redo(back.stack, back.value)
    expect(forward?.value).toBe('second')
    expect(forward?.stack.past).toEqual(['first'])
    expect(forward?.stack.future).toEqual([])
  })

  it('walks a whole history back and forward again', () => {
    let s = empty()
    s = recordEdit(s, 'v0', { at: 0 })
    s = recordEdit(s, 'v1', { at: 5000 })
    s = recordEdit(s, 'v2', { at: 10000 })
    let doc = 'v3'

    for (const expected of ['v2', 'v1', 'v0']) {
      const step = undo(s, doc)!
      s = step.stack
      doc = step.value
      expect(doc).toBe(expected)
    }
    expect(canUndo(s)).toBe(false)
    expect(undo(s, doc)).toBeNull() // silent no-op at the bottom

    for (const expected of ['v1', 'v2', 'v3']) {
      const step = redo(s, doc)!
      s = step.stack
      doc = step.value
      expect(doc).toBe(expected)
    }
    expect(canRedo(s)).toBe(false)
    expect(redo(s, doc)).toBeNull()
  })

  it('throws the redo pile away when a new edit is recorded after an undo', () => {
    const s = recordEdit(empty(), 'first', { at: 0 })
    const back = undo(s, 'second')!
    expect(canRedo(back.stack)).toBe(true)
    const branched = recordEdit(back.stack, 'first', { at: 20000 })
    expect(branched.future).toEqual([])
    expect(canRedo(branched)).toBe(false)
  })

  it('breaks a typing run, so the next keystroke starts its own step', () => {
    let s = recordEdit(empty(), 'v0', { at: 0 })
    s = recordEdit(s, 'v1', { coalesceKey: 'k', at: 50 })
    const back = undo(s, 'v2')! // back to 'v1'; past is ['v0'] again
    // Same key, still inside the window — it would merge if undo had not cut the run.
    s = recordEdit(back.stack, 'v1', { coalesceKey: 'k', at: 100 })
    expect(s.past).toEqual(['v0', 'v1'])
  })

  it('leaves the stack it was given untouched', () => {
    const s = recordEdit(empty(), 'first', { at: 0 })
    undo(s, 'second')
    expect(s.past).toEqual(['first'])
    expect(s.future).toEqual([])
  })
})
