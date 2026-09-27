import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { formatLengthFigure, formatTickerReadout } from '@katib/core'

/**
 * THE SHORTS CLOCK, guarded at the source (ADR 0030).
 *
 * Two facts about the Shorts lens are easy to undo by accident and impossible to see
 * in a unit test without standing up the whole session provider, so they are pinned
 * here by reading the component — the same technique `marks.priority.test.ts` uses on
 * the stylesheet, and for the same reason: the rule matters more than the mechanism.
 *
 * 1. **The header is measured in the shorts' own unit.** It reads the DOCUMENT's
 *    Format otherwise, and that Format says "run-min" — which rounded a real 24
 *    seconds of marked material to "0 min run" while the clips beneath it read 0:21
 *    and 0:03. A total that disagrees with its own parts is the defect QA 17 reported
 *    one level up, found again in the N3 walkthrough and fixed there.
 * 2. **Every figure is counted at ONE pace**, resolved once through `spokenWpm` — the
 *    writer's own where they set one, the Format's labelled clock otherwise — and each
 *    clip's own length comes from `sectionPlayableRuntimeMinutes`, the same function
 *    the header's total reduces over.
 */

const LENS = readFileSync(join(__dirname, 'ReelsLens.tsx'), 'utf8')

describe('the Shorts lens counts one way', () => {
  it('states its total in mm:ss, not in the document Format’s minutes', () => {
    // Led by its own unit, as every length the studio states is (the phone design's Part 2,
    // decision 3; ADR 0247): "0:24 · 57 words".
    expect(LENS).toMatch(/formatLengthFigure\([\s\S]*?'sec',\s*\)/)
    // The regression itself: reading the document's own unit is what produced "0 min run".
    expect(LENS).not.toContain('activeFormat?.lengthUnit')
  })

  it('resolves the pace once, and measures each clip with the shared per-section function', () => {
    // The pace is resolved ONCE, at the top, and every figure below reads that one
    // value. It gained a third argument in N6 — the writer's own studio-wide pace —
    // which is one more input to the same single resolution, so the guard allows it
    // while still failing if a second resolution ever appears.
    expect(LENS).toMatch(/spokenWpm\(activeDocument, activeFormat(, pace)?\)/)
    expect(LENS).toContain('sectionPlayableRuntimeMinutes(activeDocument, section, tempo, activeFormat)')
    // The header's total is the SAME reduction, so the parts cannot disagree with it.
    expect(LENS).toContain('reelRuntimeMinutes(activeDocument, tempo, activeFormat)')
  })

  it('the seconds unit really renders a sub-minute total that minutes would lose', () => {
    // 24 seconds of marked material: "0 min run" says nothing, "0:24" says the thing.
    expect(formatTickerReadout(57, 24 / 60, 'sec')).toBe('57 words · 0:24')
    expect(formatTickerReadout(57, 24 / 60, 'run-min')).toBe('57 words · 0 min run')
    expect(formatLengthFigure(57, 24 / 60, 'sec')).toBe('0:24 · 57 words')
  })

  it('shows WHERE each short appears — front time, at the same pace as its duration (ADR 0051)', () => {
    // The position is counted with the SAME `tempo` the duration beside it uses, so the
    // two agree, and it is written through `formatFrontTime` so it wears the honest `~`.
    expect(LENS).toContain('sectionFrontTimeSeconds(')
    expect(LENS).toMatch(/sectionFrontTimeSeconds\([\s\S]*?tempo,\s*\n?\s*activeFormat/)
    expect(LENS).toContain('formatFrontTime(positionSeconds)')
  })
})
