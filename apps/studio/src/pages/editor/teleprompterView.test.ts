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
  clampSizePt,
  clockAt,
  currentLineIndex,
  equivalentWpm,
  lineHeightOf,
  measureChOf,
  playSeconds,
  sectionIndexAt,
  sizePxOf,
  speedFactor,
  stepSizePt,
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
