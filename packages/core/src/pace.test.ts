/**
 * THE WRITER'S OWN PACE (N6, ADR 0034).
 *
 * Two things are being protected here, and they pull in opposite directions.
 *
 * The first is that **absence must stay absence**. "No pace of my own" is a real answer
 * and is the shipped default; the moment it becomes a stored 150 the studio has stopped
 * following the Format and nobody will notice for a phase. Every function below is
 * asserted to behave EXACTLY as it did before this phase when no pace is set — which is
 * also what makes it safe that the argument is optional at ten call sites.
 *
 * The second is that **the parts must not disagree with the whole**. N3 shipped a lens
 * whose header read "0 min run" while its own clips read 0:21 and 0:03, and closed it by
 * making the total a reduction over the parts. The same failure was available here in a
 * worse form: one pace for the status bar and another for the chapters. So the ladder is
 * resolved in ONE function and everything is asserted to come out of it.
 */
import { describe, expect, it } from 'vitest'
import {
  MAX_PACE_WPM,
  MIN_PACE_WPM,
  isUsablePace,
  normalisePace,
  normalisePaceDefaults,
} from './pace'
import {
  READING_WPM,
  SPEAKING_WPM,
  clockTempos,
  createDocument,
  documentTwoClocks,
  formatClockWpm,
} from './document'
import { spokenWpm, targetReadout, targetWpm } from './targets'
import { type Format } from './types'

const VIDEO: Format = {
  id: 'format.test-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

// A READ format states it the way the packs do — the surface AND the unit, which
// `isSpokenSurface` and `clockTempos` now both key on (ADR 0169). Before that they
// disagreed here: the fixture called itself a newsletter while carrying the video's
// teleprompter surface, and only the length unit made it read.
const NEWSLETTER: Format = {
  ...VIDEO,
  id: 'format.test-news',
  lengthUnit: 'words',
  tempoWpm: 240,
  editorSurface: 'prose',
}

describe('a pace the studio will store', () => {
  it('takes a whole number inside the sane range', () => {
    expect(normalisePace(130)).toBe(130)
    expect(normalisePace(129.6)).toBe(130)
    expect(isUsablePace(MIN_PACE_WPM)).toBe(true)
    expect(isUsablePace(MAX_PACE_WPM)).toBe(true)
  })

  it('refuses a pace nobody speaks at, rather than clamping it to one they do not mean', () => {
    expect(normalisePace(MIN_PACE_WPM - 1)).toBeUndefined()
    expect(normalisePace(MAX_PACE_WPM + 1)).toBeUndefined()
    expect(normalisePace(Number.NaN)).toBeUndefined()
    expect(normalisePace(Number.POSITIVE_INFINITY)).toBeUndefined()
  })

  it('treats an absent pace as an absent pace, never as a zero', () => {
    expect(normalisePace(undefined)).toBeUndefined()
    expect(normalisePace(null)).toBeUndefined()
    expect(normalisePaceDefaults(undefined)).toEqual({})
    // Residue-free: an unusable number leaves no key behind to be read as a setting.
    expect(normalisePaceDefaults({ speakingWpm: 5 })).toEqual({})
    expect(Object.keys(normalisePaceDefaults({ readingWpm: 200 }))).toEqual(['readingWpm'])
  })
})

describe('the clocks, with no pace of the writer’s own', () => {
  it('are exactly what they were before this phase existed', () => {
    expect(clockTempos(VIDEO)).toEqual({ readingWpm: READING_WPM, speakingWpm: 150 })
    expect(clockTempos(NEWSLETTER)).toEqual({ readingWpm: 240, speakingWpm: SPEAKING_WPM })
    expect(clockTempos(null)).toEqual({ readingWpm: READING_WPM, speakingWpm: SPEAKING_WPM })
    // Passing an explicitly empty record is the same as passing nothing.
    expect(clockTempos(VIDEO, {})).toEqual(clockTempos(VIDEO))
  })
})

describe('the clocks, with the writer’s own pace', () => {
  it('replace the Format’s number for the clock the writer set, and only that one', () => {
    expect(clockTempos(VIDEO, { speakingWpm: 130 })).toEqual({
      readingWpm: READING_WPM,
      speakingWpm: 130,
    })
    expect(clockTempos(VIDEO, { readingWpm: 200 })).toEqual({
      readingWpm: 200,
      speakingWpm: 150,
    })
  })

  it('reach the Two Clocks readout, so the status bar counts at the writer’s pace', () => {
    const doc = createDocument(VIDEO, {
      now: '2026-08-17T00:00:00.000Z',
      content: { sections: [{ title: 'Hook', body: 'word '.repeat(300).trim() }] },
    })
    const atFormat = documentTwoClocks(doc, VIDEO)
    const atMine = documentTwoClocks(doc, VIDEO, { speakingWpm: 100 })
    expect(atMine.speakingWpm).toBe(100)
    // Slower pace, longer read. The reading clock is untouched, because only one was set.
    expect(atMine.speakingMinutes).toBeGreaterThan(atFormat.speakingMinutes)
    expect(atMine.readingMinutes).toBe(atFormat.readingMinutes)
  })

  it('ignore a pace outside the sane range rather than counting at it', () => {
    expect(clockTempos(VIDEO, { speakingWpm: 3 }).speakingWpm).toBe(150)
  })

  /**
   * The status bar prints TWO numbers side by side — the Format's own length ("5 min
   * run") and the Two Clocks readout ("Speaking ≈ 5 min"). The N6 walkthrough caught
   * them disagreeing the moment a pace was set, because the ticker read the Format's
   * tempo directly. They now come out of one resolution.
   */
  it('reach the Format’s own length ticker, so it cannot disagree with the clock beside it', () => {
    expect(formatClockWpm(VIDEO)).toBe(150)
    expect(formatClockWpm(VIDEO, { speakingWpm: 100 })).toBe(100)
    expect(formatClockWpm(VIDEO, { speakingWpm: 100 })).toBe(
      documentTwoClocks(createDocument(VIDEO), VIDEO, { speakingWpm: 100 }).speakingWpm,
    )
  })

  it('gives a read format its READING pace, and an unknown format the core default', () => {
    expect(formatClockWpm(NEWSLETTER)).toBe(240)
    expect(formatClockWpm(NEWSLETTER, { readingWpm: 300 })).toBe(300)
    // A writer's SPEAKING pace must not silently re-time a newsletter.
    expect(formatClockWpm(NEWSLETTER, { speakingWpm: 100 })).toBe(240)
    expect(formatClockWpm(null)).toBe(READING_WPM)
  })
})

describe('the three rungs of the pace ladder', () => {
  const doc = createDocument(VIDEO, { now: '2026-08-17T00:00:00.000Z' })

  it('falls to the Format’s clock when the writer has said nothing', () => {
    expect(targetWpm(undefined, VIDEO)).toBe(150)
    expect(spokenWpm(doc, VIDEO)).toBe(150)
  })

  it('uses the studio-wide pace over the Format’s', () => {
    expect(targetWpm(undefined, VIDEO, { speakingWpm: 120 })).toBe(120)
    expect(spokenWpm(doc, VIDEO, { speakingWpm: 120 })).toBe(120)
  })

  it('lets THIS script’s own target win over both — the nearest record to the work', () => {
    const targeted = { ...doc, target: { minutes: 8, wpm: 175 } }
    expect(targetWpm({ minutes: 8, wpm: 175 }, VIDEO, { speakingWpm: 120 })).toBe(175)
    expect(spokenWpm(targeted, VIDEO, { speakingWpm: 120 })).toBe(175)
  })

  it('says the pace is the writer’s own whichever of the two rungs supplied it', () => {
    const targeted = { ...doc, target: { minutes: 8 } }
    expect(targetReadout(targeted, { minutes: 8 }, VIDEO)?.ownPace).toBe(false)
    expect(targetReadout(targeted, { minutes: 8 }, VIDEO, { speakingWpm: 120 })?.ownPace).toBe(true)
    expect(targetReadout(targeted, { minutes: 8, wpm: 175 }, VIDEO)?.ownPace).toBe(true)
  })

  it('moves the word budget with the pace, because the budget is the pace’s arithmetic', () => {
    const targeted = { ...doc, target: { minutes: 10 } }
    const atFormat = targetReadout(targeted, { minutes: 10 }, VIDEO)
    const atMine = targetReadout(targeted, { minutes: 10 }, VIDEO, { speakingWpm: 120 })
    expect(atFormat?.budgetWords).toBe(Math.round(10 * 150 * 0.85))
    expect(atMine?.budgetWords).toBe(Math.round(10 * 120 * 0.85))
  })
})

describe('a document born holding real content (the tutorial project’s substrate)', () => {
  it('takes the seeded sections instead of the Format’s empty template', () => {
    const doc = createDocument(VIDEO, {
      now: '2026-08-17T00:00:00.000Z',
      content: {
        sections: [
          { title: 'Start here', body: 'Read this.', role: 'hook' },
          { title: 'Marked', body: 'A moment worth cutting.', reel: true },
        ],
      },
    })
    expect(doc.sections.map((section) => section.title)).toEqual(['Start here', 'Marked'])
    expect(doc.sections[0]?.role).toBe('hook')
    expect(doc.sections[1]?.reel).toBe(true)
    // Every id is minted, exactly as it is for an empty document.
    expect(new Set(doc.sections.map((section) => section.id)).size).toBe(2)
  })

  it('takes seeded materials and a seeded brief', () => {
    const doc = createDocument(VIDEO, {
      now: '2026-08-17T00:00:00.000Z',
      content: {
        materials: [{ title: 'A source', body: 'What it says.' }],
        brief: { 'key-message': 'The one idea.' },
      },
    })
    expect(doc.materials ?? []).toHaveLength(1)
    expect((doc.materials ?? [])[0]?.title).toBe('A source')
    expect((doc.materials ?? [])[0]?.sources).toEqual([])
    expect(doc.brief?.fields['key-message']).toBe('The one idea.')
  })

  it('leaves a plain new document exactly the shape it has always been', () => {
    const plain = createDocument(VIDEO, { now: '2026-08-17T00:00:00.000Z' })
    expect(plain.sections.map((section) => section.title)).toEqual(['Hook'])
    expect(plain.sections[0]?.body).toBe('')
    expect(plain.materials).toEqual([])
    // Residue-free: no empty brief key on a document that was never given one.
    expect('brief' in plain).toBe(false)
  })
})
