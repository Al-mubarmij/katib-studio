/**
 * Katib Studio — the teleprompter's INLINE furniture: the breath mark where it falls (ADR
 * 0091 piece 2's teleprompter display) and the pronouncer right after its word (ADR 0161).
 * `lineSegments` is the pure cut-and-insert step `Runs` in `TeleprompterLens.tsx` walks to
 * draw each of them exactly where it stands; it is DOM-free on purpose, the same reason
 * `teleprompterView.ts`'s arithmetic has its own test file beside the component.
 */
import { describe, expect, it } from 'vitest'
import { type AutocueBreath, type AutocueGuide, type TextRun } from '@katib/core'
import { lineSegments } from './TeleprompterLens'

const plain = (text: string): TextRun => ({ text, marks: [] })
const breathLineSegments = (runs: readonly TextRun[], breaths: readonly AutocueBreath[] | undefined) =>
  lineSegments(runs, breaths, undefined)

describe('lineSegments — the breath mark where it falls', () => {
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

describe('lineSegments — the pronouncer after its word (ADR 0161)', () => {
  const guide = (id: string, respelling: string, at: number): AutocueGuide => ({
    id,
    term: id,
    respelling,
    at,
  })

  it('cuts the line right after the anchored word and stands the pronouncer there', () => {
    const runs = [plain('The reactor is hot.')]
    expect(lineSegments(runs, undefined, [guide('p1', 'ree-AK-tor', 11)])).toEqual([
      { kind: 'text', text: 'The reactor', marks: [] },
      { kind: 'guide', guide: guide('p1', 'ree-AK-tor', 11) },
      { kind: 'text', text: ' is hot.', marks: [] },
    ])
  })

  it('stands at the very end when its word ends the line, with no trailing text segment', () => {
    const runs = [plain('Here is Chernobyl')]
    expect(lineSegments(runs, undefined, [guide('p1', 'chur-NOH-bil', 17)])).toEqual([
      { kind: 'text', text: 'Here is Chernobyl', marks: [] },
      { kind: 'guide', guide: guide('p1', 'chur-NOH-bil', 17) },
    ])
  })

  it('splits a MARKED run around the pronouncer, keeping the writer\'s emphasis on both pieces', () => {
    const mark = { kind: 'emphasis' as const, start: 0, end: 11 }
    const runs: TextRun[] = [{ text: 'The reactor', marks: [mark] }, plain(' is hot.')]
    expect(lineSegments(runs, undefined, [guide('p1', 'ree-AK-tor', 11)])).toEqual([
      { kind: 'text', text: 'The reactor', marks: [mark] },
      { kind: 'guide', guide: guide('p1', 'ree-AK-tor', 11) },
      { kind: 'text', text: ' is hot.', marks: [] },
    ])
  })

  it('puts two pronouncers on one line in text order, whatever order they arrive in', () => {
    const runs = [plain('Chernobyl and Fukushima both.')]
    const first = guide('p1', 'chur-NOH-bil', 9)
    const second = guide('p2', 'foo-koo-SHEE-mah', 23)
    expect(lineSegments(runs, undefined, [second, first])).toEqual([
      { kind: 'text', text: 'Chernobyl', marks: [] },
      { kind: 'guide', guide: first },
      { kind: 'text', text: ' and Fukushima', marks: [] },
      { kind: 'guide', guide: second },
      { kind: 'text', text: ' both.', marks: [] },
    ])
  })

  it('reads the pronouncer BEFORE the breath when both stand in the same gap', () => {
    // The pronouncer belongs to the word that just ended; the breath is the pause after it.
    const runs = [plain('Chernobyl was the site.')]
    const g = guide('p1', 'chur-NOH-bil', 9)
    expect(lineSegments(runs, [{ id: 'br1', at: 9 }], [g])).toEqual([
      { kind: 'text', text: 'Chernobyl', marks: [] },
      { kind: 'guide', guide: g },
      { kind: 'breath', id: 'br1' },
      { kind: 'text', text: ' was the site.', marks: [] },
    ])
  })

  it('keeps an ARABIC line whole, cutting only at the pronouncer\'s own gap', () => {
    const runs = [plain('كان موقع تشيرنوبل هو المكان.')]
    const g = guide('p1', 'chur-NOH-bil', 17)
    expect(lineSegments(runs, undefined, [g])).toEqual([
      { kind: 'text', text: 'كان موقع تشيرنوبل', marks: [] },
      { kind: 'guide', guide: g },
      { kind: 'text', text: ' هو المكان.', marks: [] },
    ])
  })
})
