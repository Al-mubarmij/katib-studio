import type { AutocueBlock } from '@katib/core'
import { describe, expect, it } from 'vitest'
import {
  ALIGNMENTS,
  MEASURES,
  READING_POSITION,
  SIZE_DEFAULT_PT,
  SIZE_MAX_PT,
  SIZE_MIN_PT,
  SIZE_STEP_PT,
  SPEEDS,
  MANUAL_SCROLL_EPSILON_PX,
  blockLanguages,
  clampSizePt,
  clockAt,
  currentLineIndex,
  equivalentWpm,
  lineHeightOf,
  measureChOf,
  playSeconds,
  playheadStep,
  sectionIndexAt,
  prompterTypeOf,
  readAt,
  readStretches,
  scriptParts,
  sizePxOf,
  speedFactor,
  stepSizePt,
  startOf,
  stepSpeed,
} from './teleprompterView'

/**
 * The teleprompter's view options — the honesty and the arithmetic, asserted here rather
 * than in the browser harness (whose key events and animation clock are unreliable,
 * HANDOFF constraint 7). The component wires these to the DOM; these tests fix the
 * invariants the DOM cannot change.
 */
describe('teleprompter speed is a multiplier over the one clock (ADR 0015, ADR 0004)', () => {
  it('1× is the identity — no factor, no second number', () => {
    expect(speedFactor('1')).toBe(1)
    // At 1× the equivalent wpm IS the measured wpm, never a fabricated one.
    expect(equivalentWpm(150, speedFactor('1'))).toBe(150)
  })

  it('the equivalent wpm is the honest clock times the factor, rounded', () => {
    expect(equivalentWpm(150, 1.25)).toBe(188)
    expect(equivalentWpm(150, 1.5)).toBe(225)
    expect(equivalentWpm(150, 0.75)).toBe(113)
  })

  it('steps up and down the named ladder, clamped at both ends', () => {
    expect(stepSpeed('1', 1)).toBe('1.25')
    expect(stepSpeed('1', -1)).toBe('0.75')
    // Clamped: the fastest cannot go faster, the slowest cannot go slower.
    expect(stepSpeed('1.5', 1)).toBe('1.5')
    expect(stepSpeed('0.75', -1)).toBe('0.75')
  })

  it('every named step is a real, distinct factor and 1× exists as the default', () => {
    const factors = SPEEDS.map((step) => step.factor)
    expect(factors).toEqual([...new Set(factors)])
    expect(SPEEDS.some((step) => step.id === '1' && step.factor === 1)).toBe(true)
  })
})

describe('the live clock is derived from the same pace, never a second stopwatch (ADR 0083 §5)', () => {
  it('the total shrinks with the multiplier — the same read, played faster', () => {
    // 300 words at 150 wpm is 120s at 1×; at 1.5× the rehearsal takes 80s.
    expect(playSeconds(300, 150, 1)).toBe(120)
    expect(playSeconds(300, 150, 1.5)).toBe(80)
  })

  it('returns 0 when there is no pace to derive from', () => {
    expect(playSeconds(300, 0, 1)).toBe(0)
    expect(playSeconds(300, 150, 0)).toBe(0)
  })

  it('a zero-word script has no seconds and no distance — the state the play guard exists for (F3)', () => {
    // The defensive pin (ADR 0132 addendum 4, register F3). The play loop bails with
    // `distance <= 0 || seconds <= 0` and stops. Both halves bottom out ONLY at zero
    // words, and this fixes that arithmetic:
    //
    // Seconds: the loop's own expression is `(words / tempo) * 60` — playSeconds
    // without the factor — so zero words is zero seconds at any real pace.
    expect(playSeconds(0, 150, 1)).toBe(0)
    expect(playSeconds(0, 60, 1.5)).toBe(0)
    // Distance: the reading-line padding (teleprompter.css, ADR 0132 §3) is
    // `box × lead` before the text and `box × (1 − lead)` after it, so the two pads
    // ALWAYS sum to exactly one box height — and
    // `distance = scrollHeight − clientHeight = (content + box) − box = content`.
    // Zero content is therefore the only way distance reaches zero; any script with
    // words has real scroll room. That is why Play greys on zero words (the component
    // gate) and why the loop's bail is belt and braces, not a live code path.
    const box = 480
    const lead = box * READING_POSITION
    const leadOut = box * (1 - READING_POSITION)
    expect(lead + leadOut).toBeCloseTo(box, 10)
    // scrollHeight = content + both pads; clientHeight = the box itself.
    const distanceFor = (contentHeight: number) => contentHeight + lead + leadOut - box
    expect(distanceFor(0)).toBeCloseTo(0, 10)
    expect(distanceFor(1)).toBeGreaterThan(0)
  })

  it('elapsed and remaining always sum to the total, whatever the fraction', () => {
    const total = 120
    expect(clockAt(total, 0)).toEqual({ elapsed: 0, remaining: 120 })
    expect(clockAt(total, 0.5)).toEqual({ elapsed: 60, remaining: 60 })
    expect(clockAt(total, 1)).toEqual({ elapsed: 120, remaining: 0 })
    // A fraction outside 0..1 is clamped, so the clock never goes negative or past the end.
    expect(clockAt(total, 1.4)).toEqual({ elapsed: 120, remaining: 0 })
    expect(clockAt(total, -0.2)).toEqual({ elapsed: 0, remaining: 120 })
  })
})

describe('the playhead is a float the loop owns, so integer scrollTop cannot stall it (ADR 0132 addendum)', () => {
  it('accumulates sub-pixel steps even when the DOM rounds every write to a whole pixel', () => {
    // The Safari stall, in miniature: 100 frames advancing 0.4px each. The DOM hands
    // back a FLOORED copy of whatever was last written (Safari rounds scrollTop on
    // write and read); the old `scrollTop += delta` shape rounded back to its start
    // every frame and never moved. The float accumulator must reach ~40px anyway.
    let position = 0
    for (let i = 0; i < 100; i += 1) {
      const domScrollTop = Math.floor(position) // what Safari would report back
      position = playheadStep(position, domScrollTop, 16, 0.025, 10_000) // 16ms × 0.025px/ms = 0.4px
    }
    expect(position).toBeCloseTo(40, 5)
  })

  it('treats sub-epsilon DOM drift as rounding, not as the reader scrolling', () => {
    // Safari reports 100 for a written 100.7 — within the rounding epsilon, so the
    // loop keeps its own float rather than adopting the rounded value.
    expect(playheadStep(100.7, 100, 16, 0.025, 10_000)).toBeCloseTo(101.1, 5)
    expect(MANUAL_SCROLL_EPSILON_PX).toBe(2)
  })

  it('adopts a genuine manual scroll — the scrollbar drag the wheel-pause never sees', () => {
    // The reader dragged the scrollbar from ~100 to 400: the DOM has moved further
    // than rounding can explain, so the reader's position wins and the read goes on
    // from there.
    expect(playheadStep(100.7, 400, 16, 0.025, 10_000)).toBeCloseTo(400.4, 5)
  })

  it('clamps at the end of the scrollable distance', () => {
    expect(playheadStep(9_999.9, 9_999, 16, 10, 10_000)).toBe(10_000)
  })
})

describe('the reading line places the current section and the current line (ADR 0083 §3/§13)', () => {
  it('is one shared constant, so the cue, focus and section-jump cannot disagree', () => {
    expect(READING_POSITION).toBe(0.4)
  })

  it('names the last section whose top has passed the reading line', () => {
    // Three blocks whose top edges sit at 10, 200 and 500 in the same space as readingY.
    const tops = [10, 200, 500]
    expect(sectionIndexAt(tops, 5)).toBe(0) // nothing has crossed yet — clamp to first
    expect(sectionIndexAt(tops, 150)).toBe(0)
    expect(sectionIndexAt(tops, 250)).toBe(1)
    expect(sectionIndexAt(tops, 900)).toBe(2)
  })

  it('lights the line the eye is on, or the last one passed in a gap, or none at the very top', () => {
    const rects = [
      { top: 0, bottom: 20 },
      { top: 30, bottom: 50 },
      { top: 60, bottom: 80 },
    ]
    expect(currentLineIndex(rects, 40)).toBe(1) // inside line 1's box
    expect(currentLineIndex(rects, 25)).toBe(0) // in the gap after line 0
    expect(currentLineIndex(rects, -5)).toBe(-1) // above every line — nothing lit
    expect(currentLineIndex(rects, 100)).toBe(2) // past the last line
  })
})

describe('the type-size stepper is a continuous pt range, clamped at both ends (ADR 0084)', () => {
  it('defaults to 48pt, unchanged from the three old steps', () => {
    expect(SIZE_DEFAULT_PT).toBe(48)
  })

  it('steps by SIZE_STEP_PT in either direction', () => {
    expect(stepSizePt(48, 1)).toBe(48 + SIZE_STEP_PT)
    expect(stepSizePt(48, -1)).toBe(48 - SIZE_STEP_PT)
  })

  it('clamps at the floor — the − step is a no-op once the size cannot go lower', () => {
    expect(stepSizePt(SIZE_MIN_PT, -1)).toBe(SIZE_MIN_PT)
    expect(clampSizePt(SIZE_MIN_PT - 100)).toBe(SIZE_MIN_PT)
  })

  it('clamps at the ceiling — the + step is a no-op once the size cannot go higher', () => {
    expect(stepSizePt(SIZE_MAX_PT, 1)).toBe(SIZE_MAX_PT)
    expect(clampSizePt(SIZE_MAX_PT + 100)).toBe(SIZE_MAX_PT)
  })

  it('renders at the same pt→px ratio the three old named steps used', () => {
    // 48/60/72pt rendered at 64/80/96px before ADR 0084 — the same ×4/3 ratio, now
    // applied to every pt value the stepper can reach, not just three of them.
    expect(sizePxOf(48)).toBe(64)
    expect(sizePxOf(60)).toBe(80)
    expect(sizePxOf(72)).toBe(96)
    expect(sizePxOf(SIZE_MIN_PT)).toBe(32)
    expect(sizePxOf(SIZE_MAX_PT)).toBe(160)
  })
})

describe('the named-step lookups fall back to today’s shipped values', () => {
  it('line spacing and column width resolve their steps, defaulting to 1.5 and 60ch', () => {
    expect(lineHeightOf('standard')).toBe(1.5)
    expect(lineHeightOf('loose')).toBe(2)
    expect(measureChOf('standard')).toBe(60)
    expect(measureChOf('wide')).toBe(72)
    // Standard is today's value, so a writer who never opens the gear sees no change.
    expect(MEASURES.find((step) => step.id === 'standard')?.ch).toBe(60)
  })

  it('alignment is logical Start/Center, not physical left/right (bidi)', () => {
    expect(ALIGNMENTS.map((step) => step.id)).toEqual(['start', 'center'])
  })
})

describe('a face and a size for each language (ADR 0257 VD-10)', () => {
  it('opens as the prompter was, and keeps only a face and a size it has', () => {
    const type = prompterTypeOf(undefined, 48)
    expect([type.ar.size, type.en.size]).toEqual([48, 48])
    expect(type.ar.face.family).toBe(type.en.face.family)
    expect(prompterTypeOf(undefined, 24).ar.size).toBe(24)
    const kept = prompterTypeOf({ ar: { face: 'naskh', size: 56 }, en: { face: 'comic', size: 9000 } }, 48)
    expect(kept.ar).toMatchObject({ face: { label: 'Noto Naskh Arabic' }, size: 56 })
    expect(kept.en).toMatchObject({ face: { label: 'IBM Plex Sans' }, size: SIZE_MAX_PT })
    expect(prompterTypeOf({ ar: 'large', en: null } as never, 48)).toEqual(type)
  })

  it('reads each line’s language from its letters, and gives a line with none the one before it', () => {
    const line = (text: string) => ({ text }) as AutocueBlock['lines'][number]
    const blocks = [
      { sectionId: 'a', header: '1986', lines: [line('عادت NASA إلى القمر.'), line('2024.')], cues: ['(pause)'] },
      { sectionId: 'b', header: 'The gate', lines: [line('12.'), line('سوق, said the man at the old gate.')], cues: [] },
    ] as unknown as AutocueBlock[]
    expect(blockLanguages(blocks)).toEqual([
      { header: 'ar', lines: ['ar', 'ar'], cues: ['en'] },
      { header: 'en', lines: ['en', 'en'], cues: [] },
    ])
  })

  it('starts a line with no letter from the side of the words it goes with', () => {
    expect(startOf('1986.', 'ar')).toBe('rtl')
    expect(startOf('1986.', 'en')).toBe('ltr')
    expect(startOf('سنة 1986.', 'ar')).toBe('rtl')
    // One that holds both scripts starts on the side most of its words are on (ADR 0243 point 6).
    expect(startOf('NASA أطلقته في 1986.', 'ar')).toBe('rtl')
  })

  it('sets the other script’s words apart whole, and loses nothing', () => {
    const cut = scriptParts
    expect(cut('مع Blue Origin 9, في 2024.', 'ar')).toEqual(['مع ', 'Blue Origin 9', ', في 2024.'])
    expect(cut('They say سُوقُ الخُضارِ, all day.', 'en')).toEqual(['They say ', 'سُوقُ الخُضارِ', ', all day.'])
    expect(cut('No other script.', 'en')).toEqual(['No other script.'])
    const mixed = 'قال «Café Noir» ثم BBC و CNN.'
    expect(cut(mixed, 'ar').join('')).toBe(mixed)
  })
})

describe('when each line is read, with two sizes in one script (ADR 0257 VD-10)', () => {
  it('one language is one even speed, whatever its lines hold', () => {
    const even = readStretches([{ top: 40, language: 'en', words: 1 }, { top: 100, language: 'en', words: 19 }], 200)
    for (const position of [0, 30, 100, 150, 200]) {
      expect(readAt(even, position).at).toBeCloseTo(position / 200)
      expect(readAt(even, position).rate).toBeCloseTo(200)
    }
  })

  it('each language takes the time of its words and not of its pixels', () => {
    const two = readStretches(
      [
        { top: 10, language: 'ar', words: 30 },
        { top: 600, language: 'en', words: 10 },
        { top: 700, language: 'en', words: 20 },
      ],
      800,
    )
    expect(readAt(two, 600).at).toBeCloseTo(0.5)
    expect(readAt(two, 700).at).toBeCloseTo(0.75)
    expect(readAt(two, 800).at).toBe(1)
    expect(readAt(two, 0).rate / readAt(two, 650).rate).toBeCloseTo(3)
  })

  it('nothing to read is no time', () => {
    expect(readAt([], 10).at).toBe(0)
    expect(readAt([], 10).rate).toBe(0)
  })
})
