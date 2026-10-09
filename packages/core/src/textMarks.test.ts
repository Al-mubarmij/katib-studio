import { describe, expect, it } from 'vitest'
import {
  activeMarksIn,
  coversWholly,
  markClassName,
  markSemanticTag,
  marksOf,
  normaliseTextMarks,
  readTextMarks,
  remapTextMarks,
  sameTextMarks,
  sliceTextMarks,
  swatchesFor,
  textRuns,
  toggleTextMark,
  type TextMark,
} from './textMarks'

const BODY = 'The reactor was running an experiment.'

describe('normalising a mark list (ADR 0035)', () => {
  it('drops an empty span, clamps a wild one, and merges two that touch', () => {
    const marks: TextMark[] = [
      { kind: 'bold', start: 5, end: 5 },
      { kind: 'bold', start: 0, end: 3 },
      { kind: 'bold', start: 3, end: 7 },
      { kind: 'italic', start: -20, end: 4000 },
    ]
    expect(normaliseTextMarks(marks, BODY)).toEqual([
      { kind: 'bold', start: 0, end: 7 },
      { kind: 'italic', start: 0, end: BODY.length },
    ])
  })

  it('keeps two highlights of DIFFERENT colours apart, and merges two of the same', () => {
    const marks: TextMark[] = [
      { kind: 'highlight', start: 0, end: 3, value: 'green' },
      { kind: 'highlight', start: 3, end: 6, value: 'green' },
      { kind: 'highlight', start: 6, end: 9, value: 'blue' },
    ]
    expect(normaliseTextMarks(marks, BODY)).toEqual([
      { kind: 'highlight', start: 0, end: 6, value: 'green' },
      { kind: 'highlight', start: 6, end: 9, value: 'blue' },
    ])
  })

  it('snaps a span that would split a grapheme out to whole characters', () => {
    // A family emoji is one grapheme built from several code units; a browser selection
    // must never leave half of it bold.
    const text = 'a👩‍👩‍👦b'
    const inside = normaliseTextMarks([{ kind: 'bold', start: 2, end: 4 }], text)[0]
    expect(inside).toBeDefined()
    expect(text.slice(inside!.start, inside!.end)).toBe('👩‍👩‍👦')
  })

  it('reads a damaged, foreign or missing value as no marks at all', () => {
    expect(readTextMarks(undefined, BODY)).toEqual([])
    expect(readTextMarks('bold', BODY)).toEqual([])
    expect(readTextMarks([{ kind: 'sparkle', start: 0, end: 3 }], BODY)).toEqual([])
    expect(readTextMarks([{ kind: 'bold', start: 'a', end: 3 }], BODY)).toEqual([])
    expect(marksOf({ body: BODY })).toEqual([])
  })

  it('replaces an unknown swatch with the kind’s default rather than storing it', () => {
    expect(readTextMarks([{ kind: 'highlight', start: 0, end: 3, value: 'chartreuse' }], BODY))
      .toEqual([{ kind: 'highlight', start: 0, end: 3, value: 'yellow' }])
  })

  it('carries no value on the kinds that have none, strikethrough included', () => {
    expect(swatchesFor('bold')).toEqual([])
    expect(swatchesFor('strikethrough')).toEqual([])
    expect(readTextMarks([{ kind: 'bold', start: 0, end: 3, value: 'green' }], BODY))
      .toEqual([{ kind: 'bold', start: 0, end: 3 }])
    expect(readTextMarks([{ kind: 'strikethrough', start: 0, end: 3, value: 'green' }], BODY))
      .toEqual([{ kind: 'strikethrough', start: 0, end: 3 }])
  })
})

describe('toggling a mark the way a button does', () => {
  it('covers a partly-marked range on the first press, and clears it on the second', () => {
    const partly: TextMark[] = [{ kind: 'bold', start: 0, end: 3 }]
    const on = toggleTextMark(partly, BODY, 'bold', 0, 11)
    expect(on).toEqual([{ kind: 'bold', start: 0, end: 11 }])
    expect(toggleTextMark(on, BODY, 'bold', 0, 11)).toEqual([])
  })

  it('punches a hole when only the middle is turned off', () => {
    const all: TextMark[] = [{ kind: 'bold', start: 0, end: 12 }]
    expect(toggleTextMark(all, BODY, 'bold', 4, 8)).toEqual([
      { kind: 'bold', start: 0, end: 4 },
      { kind: 'bold', start: 8, end: 12 },
    ])
  })

  it('swaps one swatch for another rather than stacking them', () => {
    const green: TextMark[] = [{ kind: 'highlight', start: 0, end: 6, value: 'green' }]
    expect(toggleTextMark(green, BODY, 'highlight', 0, 6, 'blue')).toEqual([
      { kind: 'highlight', start: 0, end: 6, value: 'blue' },
    ])
  })

  it('reports only what covers the WHOLE range as active', () => {
    const marks: TextMark[] = [
      { kind: 'bold', start: 0, end: 12 },
      { kind: 'italic', start: 0, end: 4 },
    ]
    expect(coversWholly(marks, 'bold', 2, 10)).toBe(true)
    expect(coversWholly(marks, 'italic', 2, 10)).toBe(false)
    expect(activeMarksIn(marks, 2, 10)).toEqual([{ kind: 'bold' }])
  })
})

describe('what happens when the words move underneath (ADR 0035 §5)', () => {
  it('keeps a mark that sits entirely before the change', () => {
    const before = 'alpha beta gamma'
    const after = 'alpha beta DELTA'
    expect(remapTextMarks([{ kind: 'bold', start: 0, end: 5 }], before, after)).toEqual([
      { kind: 'bold', start: 0, end: 5 },
    ])
  })

  it('shifts a mark that sits entirely after the change by the length delta', () => {
    const before = 'alpha beta gamma'
    const after = 'a beta gamma'
    const marks = remapTextMarks([{ kind: 'bold', start: 11, end: 16 }], before, after)
    expect(marks).toEqual([{ kind: 'bold', start: 7, end: 12 }])
    expect(after.slice(7, 12)).toBe('gamma')
  })

  it('clips a mark that straddles the change back to the parts that did not move', () => {
    const before = 'alpha beta gamma'
    const after = 'alpha XXXXXXXX gamma'
    const marks = remapTextMarks([{ kind: 'bold', start: 3, end: 13 }], before, after)
    // The head "ha " survives and so does the tail "ga"; the rewritten middle is dropped.
    expect(marks.every((mark) => mark.end <= 6 || mark.start >= 14)).toBe(true)
  })

  it('drops a mark whose text is gone, in silence', () => {
    expect(remapTextMarks([{ kind: 'bold', start: 6, end: 10 }], 'alpha beta', 'alpha')).toEqual([])
  })

  it('is a no-op when the body did not change', () => {
    const marks: TextMark[] = [{ kind: 'bold', start: 0, end: 3 }]
    expect(remapTextMarks(marks, BODY, BODY)).toEqual(marks)
  })
})

describe('slicing marks out with the text (what a Cut takes)', () => {
  it('rebases the spans that fall inside the slice and drops the rest', () => {
    const marks: TextMark[] = [
      { kind: 'bold', start: 0, end: 4 },
      { kind: 'italic', start: 8, end: 14 },
    ]
    expect(sliceTextMarks(marks, 6, 20)).toEqual([{ kind: 'italic', start: 2, end: 8 }])
  })
})

describe('cutting text into runs for a renderer', () => {
  it('produces the fewest runs where the mark set is constant', () => {
    const runs = textRuns('abcdef', [
      { kind: 'bold', start: 0, end: 4 },
      { kind: 'italic', start: 2, end: 6 },
    ])
    expect(runs.map((run) => run.text)).toEqual(['ab', 'cd', 'ef'])
    expect(runs.map((run) => run.marks.map((mark) => mark.kind))).toEqual([
      ['bold'],
      ['bold', 'italic'],
      ['italic'],
    ])
  })

  it('returns one plain run when there is nothing marked', () => {
    expect(textRuns('abc', [])).toEqual([{ text: 'abc', marks: [] }])
  })

  it('handles Arabic exactly as it handles Latin — offsets are offsets', () => {
    const arabic = 'المفاعل كان يعمل'
    const runs = textRuns(arabic, [{ kind: 'bold', start: 0, end: 7 }])
    expect(runs[0]?.text).toBe('المفاعل')
    expect(runs[0]?.marks[0]?.kind).toBe('bold')
  })

  it('names a class the same way everywhere', () => {
    expect(markClassName({ kind: 'bold', start: 0, end: 1 })).toBe('w-mark-bold')
    expect(markClassName({ kind: 'highlight', start: 0, end: 1, value: 'green' })).toBe(
      'w-mark-highlight-green',
    )
  })

  /**
   * The one place `runsToHtml` (core) and `MarkedText` (the studio's read-only
   * component) both read which kind gets a semantic element — an accessibility-audit
   * finding: `MarkedText` used to wrap every kind in a `<span>`, so bold and italic
   * text was silent to a screen reader in the prompter and every read-only preview.
   */
  it('gives bold, italic, underline and strikethrough a semantic element; highlight and colour none', () => {
    expect(markSemanticTag('bold')).toBe('strong')
    expect(markSemanticTag('italic')).toBe('em')
    expect(markSemanticTag('underline')).toBe('u')
    // `<s>` — struck-but-present, the sibling of `<u>`; never `<del>` (ADR 0035 addendum).
    expect(markSemanticTag('strikethrough')).toBe('s')
    expect(markSemanticTag('highlight')).toBeNull()
    expect(markSemanticTag('color')).toBeNull()
  })
})

describe('comparing two mark lists', () => {
  it('normalises both sides first, so two ways of saying the same thing agree', () => {
    const a: TextMark[] = [{ kind: 'bold', start: 0, end: 4 }]
    const b: TextMark[] = [
      { kind: 'bold', start: 0, end: 2 },
      { kind: 'bold', start: 2, end: 4 },
    ]
    expect(sameTextMarks(a, b, BODY)).toBe(true)
    expect(sameTextMarks(a, [{ kind: 'italic', start: 0, end: 4 }], BODY)).toBe(false)
  })

  it('agrees on two lists that read the same as written, normalised or not', () => {
    // Split runs nobody merged: the same list twice is the same formatting.
    const split: TextMark[] = [
      { kind: 'bold', start: 0, end: 2 },
      { kind: 'bold', start: 2, end: 4 },
    ]
    expect(sameTextMarks(split, split.map((mark) => ({ ...mark })), BODY)).toBe(true)
    expect(sameTextMarks([], [], BODY)).toBe(true)
    expect(sameTextMarks(split, [], BODY)).toBe(false)
    // A highlight's colour is part of what it says.
    const yellow: TextMark[] = [{ kind: 'highlight', start: 0, end: 4, value: 'yellow' }]
    expect(sameTextMarks(yellow, [{ kind: 'highlight', start: 0, end: 4, value: 'green' }], BODY)).toBe(false)
  })
})
