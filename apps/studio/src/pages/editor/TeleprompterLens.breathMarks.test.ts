/**
 * Katib Studio — the teleprompter's INLINE breath-mark rendering (ADR 0091 piece 2's
 * teleprompter display). `breathLineSegments` is the pure cut-and-insert step `Runs` in
 * `TeleprompterLens.tsx` walks to draw the glyph exactly where a breath mark falls; it
 * is DOM-free on purpose, the same reason `teleprompterView.ts`'s arithmetic has its own
 * test file beside the component.
 */
import { describe, expect, it } from 'vitest'
import { type AutocueBreath, type TextRun } from '@katib/core'
import { breathLineSegments } from './TeleprompterLens'

const plain = (text: string): TextRun => ({ text, marks: [] })

describe('breathLineSegments', () => {
  it('with no breaths, passes runs through as plain text segments', () => {
    const runs = [plain('Hello '), plain('world.')]
    expect(breathLineSegments(runs, undefined)).toEqual([
      { kind: 'text', text: 'Hello ', marks: [] },
      { kind: 'text', text: 'world.', marks: [] },
    ])
  })

  it('drops an empty run when there are no breaths to anchor it', () => {
    expect(breathLineSegments([plain('')], undefined)).toEqual([])
  })

  it('cuts a run in two around a breath mark inside it', () => {
    const runs = [plain('Hello world today.')]
    const breaths: AutocueBreath[] = [{ id: 'br1', at: 5 }]
    expect(breathLineSegments(runs, breaths)).toEqual([
      { kind: 'text', text: 'Hello', marks: [] },
      { kind: 'breath', id: 'br1' },
      { kind: 'text', text: ' world today.', marks: [] },
    ])
  })

  it('places a breath at the exact boundary between two runs without an empty slice', () => {
    const runs = [plain('Hello'), plain(' world')]
    const breaths: AutocueBreath[] = [{ id: 'br1', at: 5 }]
    expect(breathLineSegments(runs, breaths)).toEqual([
      { kind: 'text', text: 'Hello', marks: [] },
      { kind: 'breath', id: 'br1' },
      { kind: 'text', text: ' world', marks: [] },
    ])
  })

  it('places a breath at the very end of the line, with no trailing text segment', () => {
    const runs = [plain('Hi')]
    const breaths: AutocueBreath[] = [{ id: 'br1', at: 2 }]
    expect(breathLineSegments(runs, breaths)).toEqual([
      { kind: 'text', text: 'Hi', marks: [] },
      { kind: 'breath', id: 'br1' },
    ])
  })

  it('splits a MARKED run around a breath, keeping the marks on both pieces', () => {
    const mark = { kind: 'emphasis' as const, start: 0, end: 5 }
    const runs: TextRun[] = [{ text: 'Hello', marks: [mark] }]
    const breaths: AutocueBreath[] = [{ id: 'br1', at: 2 }]
    expect(breathLineSegments(runs, breaths)).toEqual([
      { kind: 'text', text: 'He', marks: [mark] },
      { kind: 'breath', id: 'br1' },
      { kind: 'text', text: 'llo', marks: [mark] },
    ])
  })

  it('renders two breath marks in the same run, in order', () => {
    const runs = [plain('One two three')]
    const breaths: AutocueBreath[] = [
      { id: 'br2', at: 7 }, // out of order on purpose — the function must sort
      { id: 'br1', at: 3 },
    ]
    // "One two three" — index 3 is right after "One" (before its space); index 7 is
    // right after "two" (before ITS space): "One"[0,3) " two"[3,7) " three"[7,13).
    expect(breathLineSegments(runs, breaths)).toEqual([
      { kind: 'text', text: 'One', marks: [] },
      { kind: 'breath', id: 'br1' },
      { kind: 'text', text: ' two', marks: [] },
      { kind: 'breath', id: 'br2' },
      { kind: 'text', text: ' three', marks: [] },
    ])
  })
})
