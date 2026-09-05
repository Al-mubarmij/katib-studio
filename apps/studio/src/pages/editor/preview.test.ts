import { describe, expect, it } from 'vitest'
import { captionsFromSections, runtimeMinutesForText, type DerivedChapter, type StudioDocument } from '@katib/core'
import { LONG_VIDEO_FORMAT, SHORT_VIDEO_FORMAT, listDeliverablesProfiles } from '@katib/packs'
import {
  activeCameraAt,
  activeCaptionCues,
  activeFrameKindAt,
  availableLayers,
  cameraCutList,
  frameCutList,
  graphicOverlays,
  isActiveAt,
  previewChapters,
  seekPercent,
  seekTimeFromPercent,
  shotCoverage,
  spanWithinSection,
  wallClockDriver,
} from './preview'

/** The speaking clock these fixtures are timed at, passed to every within-section deriver. */
const WPM = 120

// The one shipped profile that is SHOT (ADR 0213 — a campaign declares no delivery marks).
const profile = listDeliverablesProfiles().find((p) => (p.deliveryMarks ?? []).length > 0)!
const graphicHoldSeconds = profile.defaultGraphicHoldSeconds!

/** A valid RangeAnchor literal — enough to survive `deliverablesOf`'s re-parse (`isAnchor`).
 *  `end` defaults to a one-char point; a shot passing a real `end` gets a real coverage span,
 *  which the per-passage cut model (ADR 0076 addendum) needs. `isAnchor` is types-only, so the
 *  `quote` need not match the offsets. */
const anchor = (sectionId: string, start: number, id: string, end: number = start + 1) => ({
  id,
  sectionId,
  quote: 'x',
  start,
  end,
  state: 'attached' as const,
})

/** Three chapters on the clock: [0,20) [20,40) [40,60). */
const chapters: DerivedChapter[] = [
  { sectionId: 'a', label: 'A', edited: false, startSeconds: 0, durationSeconds: 20, stamp: '00:00' },
  { sectionId: 'b', label: 'B', edited: false, startSeconds: 20, durationSeconds: 20, stamp: '00:20' },
  { sectionId: 'c', label: 'C', edited: false, startSeconds: 40, durationSeconds: 20, stamp: '00:40' },
]

const doc = {
  id: 'd1',
  title: 'Doc',
  formatId: 'format.long-video',
  status: 'draft',
  sections: [
    { id: 'a', title: 'A', body: 'Some words in section a here.' },
    { id: 'b', title: 'B', body: 'And several more words in section b.' },
    { id: 'c', title: 'C', body: 'The last section c has words too.' },
  ],
  deliverables: {
    screenNotes: [
      { id: 'lt-b', kind: 'lower-third', anchor: anchor('b', 3, 'a-lt-b'), primary: 'Dr Fahmy', secondary: 'Physicist', createdAt: '' },
      { id: 'qc-c', kind: 'quote-card', anchor: anchor('c', 2, 'a-qc-c'), primary: 'Ada Lovelace', secondary: '', quoteText: 'The engine weaves patterns.', createdAt: '' },
    ],
    shots: [
      { id: 'row-a', anchor: anchor('a', 0, 'sh-a', 20), footageType: 'footage.talking-head', visual: '', source: '', notes: '', delivery: 'delivery.to-camera-1' },
      { id: 'row-b', anchor: anchor('b', 1, 'sh-b', 30), footageType: 'footage.stock', visual: '', source: '', notes: '', delivery: 'delivery.to-camera-2' },
      { id: 'row-c', anchor: anchor('c', 0, 'sh-c'), footageType: '', visual: '', source: '', notes: '' }, // no delivery, no footageType → no cut in either list
    ],
  },
} as unknown as StudioDocument

describe('the preview seek math (Video.js seek-bar mapping)', () => {
  it('percent = currentTime / duration, clamped', () => {
    expect(seekPercent(0, 60)).toBe(0)
    expect(seekPercent(30, 60)).toBe(0.5)
    expect(seekPercent(60, 60)).toBe(1)
    expect(seekPercent(90, 60)).toBe(1)
    expect(seekPercent(10, 0)).toBe(0)
  })

  it('the inverse a drag runs: a fraction across the bar → a clock time', () => {
    expect(seekTimeFromPercent(0.5, 60)).toBe(30)
    expect(seekTimeFromPercent(1.5, 60)).toBe(60)
    expect(seekTimeFromPercent(-0.2, 60)).toBe(0)
  })
})

describe('graphic overlays — within-section start + an AUTHORED hold (ADR 0078)', () => {
  it('a lower third starts at its anchor’s within-section front-time, up for the pack default hold', () => {
    // No `holdSeconds` on lt-b, so the hold is the profile's declared default — pack DATA now,
    // not a hardcoded GRAPHIC_WINDOW_SECONDS.
    const lt = graphicOverlays(doc, chapters, 'lower-third', profile, WPM)[0]!
    // lt-b is anchored 3 chars ("And") into section b, so it starts AFTER b's start, not on it.
    const withinB = runtimeMinutesForText('And', WPM) * 60
    expect(lt.startSeconds).toBeGreaterThan(20)
    expect(lt.startSeconds).toBeCloseTo(20 + withinB, 5)
    expect(lt.endSeconds).toBeCloseTo(20 + withinB + graphicHoldSeconds, 5)
    expect(isActiveAt(lt, lt.startSeconds)).toBe(true)
    expect(isActiveAt(lt, lt.endSeconds - 0.1)).toBe(true)
    expect(isActiveAt(lt, lt.endSeconds)).toBe(false) // the window is half-open
    expect(isActiveAt(lt, lt.startSeconds - 0.1)).toBe(false)
  })

  it('an AUTHORED holdSeconds on the note overrides the pack default', () => {
    const authored = { ...doc, deliverables: { screenNotes: [
      { id: 'lt-h', kind: 'lower-third', anchor: anchor('a', 0, 'a-lt-h'), primary: 'X', secondary: 'Y', holdSeconds: 12, createdAt: '' },
    ] } } as unknown as StudioDocument
    const lt = graphicOverlays(authored, chapters, 'lower-third', profile, WPM)[0]!
    expect(lt.endSeconds - lt.startSeconds).toBeCloseTo(12, 5)
  })

  it('falls back to a fixed hold only when NO profile is passed (the pure-call case)', () => {
    // The real preview always has a profile; a null-profile pure call still yields a positive
    // window rather than an invisible zero-duration one.
    const lt = graphicOverlays(doc, chapters, 'lower-third', null, WPM)[0]!
    expect(lt.endSeconds).toBeGreaterThan(lt.startSeconds)
  })

  it('a quote card takes its own kind and its own within-section start', () => {
    const quotes = graphicOverlays(doc, chapters, 'quote-card', profile, WPM)
    expect(quotes.map((q) => q.note.kind)).toEqual(['quote-card'])
    // qc-c is anchored 2 chars ("Th") into section c → c's start plus that within-section slice.
    expect(quotes[0]!.startSeconds).toBeCloseTo(40 + runtimeMinutesForText('Th', WPM) * 60, 5)
    expect(quotes[0]!.startSeconds).toBeGreaterThan(40)
  })

  it('drops a note whose anchor section has no clock', () => {
    const orphan = { ...doc, deliverables: { screenNotes: [
      { id: 'lt-x', kind: 'lower-third', anchor: anchor('missing', 0, 'a-x'), primary: 'X', secondary: 'Y', createdAt: '' },
    ] } } as unknown as StudioDocument
    expect(graphicOverlays(orphan, chapters, 'lower-third', profile, WPM)).toEqual([])
  })

  // A short "Hook" section [0,12) followed by "Context" [12,32) — the assessment's own worked
  // example. Before the fix, an authored hold longer than the remaining section time bled the
  // overlay into Context's own captions/camera cut/frame cut.
  const shortChapters: DerivedChapter[] = [
    { sectionId: 'hook', label: 'Hook', edited: false, startSeconds: 0, durationSeconds: 12, stamp: '00:00' },
    { sectionId: 'context', label: 'Context', edited: false, startSeconds: 12, durationSeconds: 20, stamp: '00:12' },
  ]
  const shortDoc = {
    id: 'd2',
    title: 'Doc',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [
      { id: 'hook', title: 'Hook', body: 'Short hook words here now.' },
      { id: 'context', title: 'Context', body: 'The context section continues after the hook ends.' },
    ],
    deliverables: { screenNotes: [] },
  } as unknown as StudioDocument

  it('clamps endSeconds to the section boundary when the authored hold would outlive it', () => {
    const overflow = {
      ...shortDoc,
      deliverables: { screenNotes: [
        // Anchored right at Hook's own start, held for 20s — longer than Hook's whole 12s.
        { id: 'lt-overflow', kind: 'lower-third', anchor: anchor('hook', 0, 'a-lt-overflow'), primary: 'X', secondary: 'Y', holdSeconds: 20, createdAt: '' },
      ] },
    } as unknown as StudioDocument
    const lt = graphicOverlays(overflow, shortChapters, 'lower-third', profile, WPM)[0]!
    expect(lt.startSeconds).toBeCloseTo(0, 5)
    // Clamped to Hook's own end (12), not startSeconds + hold (0 + 20 = 20).
    expect(lt.endSeconds).toBe(12)
    expect(isActiveAt(lt, 11.9)).toBe(true)
    expect(isActiveAt(lt, 12)).toBe(false) // Context's own captions/cuts take over exactly here
  })

  it('positive control: a hold that fits within the section is untouched by the clamp', () => {
    const fits = {
      ...shortDoc,
      deliverables: { screenNotes: [
        { id: 'lt-fits', kind: 'lower-third', anchor: anchor('hook', 0, 'a-lt-fits'), primary: 'X', secondary: 'Y', holdSeconds: 5, createdAt: '' },
      ] },
    } as unknown as StudioDocument
    const lt = graphicOverlays(fits, shortChapters, 'lower-third', profile, WPM)[0]!
    // 5s hold well inside the 12s section — the clamp has nothing to do here.
    expect(lt.endSeconds).toBeCloseTo(lt.startSeconds + 5, 5)
  })
})

describe('spanWithinSection + shotCoverage — a shot covers the spoken time of its own words (ADR 0078)', () => {
  it('spanWithinSection returns {start, duration}: start before the range, duration = its spoken slice', () => {
    const body = 'The night was cold and the crew waited by the gate for a long hour.'
    const start = 10
    const end = 30
    const span = spanWithinSection(body, start, end, WPM, 60)
    expect(span.start).toBeCloseTo(runtimeMinutesForText(body.slice(0, start), WPM) * 60, 5)
    expect(span.duration).toBeCloseTo(runtimeMinutesForText(body.slice(start, end), WPM) * 60, 5)
    // withinSectionSeconds is exactly this span's start — one arithmetic, not two.
    expect(span.start).toBeGreaterThan(0)
  })

  it('a zero-width range (start === end) has zero duration — a point, not a span', () => {
    const body = 'Some words in section a here.'
    expect(spanWithinSection(body, 5, 5, WPM, 60).duration).toBe(0)
  })

  it('shotCoverage returns each shot’s coverage span on the video clock, in front-time order', () => {
    const coverage = shotCoverage(doc, chapters, WPM)
    // Three shot rows, each in a different section, so three coverage spans, ordered by start.
    expect(coverage.map((c) => c.id)).toEqual(['row-a', 'row-b', 'row-c'])
    for (let i = 1; i < coverage.length; i += 1) {
      expect(coverage[i]!.coverage.start).toBeGreaterThanOrEqual(coverage[i - 1]!.coverage.start)
    }
    // row-a is anchored at section a's start (offset 0), so its coverage starts at 0.
    expect(coverage[0]!.coverage.start).toBeCloseTo(0, 5)
    // Every coverage duration is the spoken length of the anchor's own passage slice.
    for (const c of coverage) expect(c.coverage.duration).toBeGreaterThanOrEqual(0)
  })

  it('drops a shot whose section has no clock', () => {
    const orphan = { ...doc, deliverables: { shots: [
      { id: 'row-x', anchor: anchor('missing', 0, 'sh-x'), footageType: '', visual: '', source: '', notes: '' },
    ] } } as unknown as StudioDocument
    expect(shotCoverage(orphan, chapters, WPM)).toEqual([])
  })
})

describe('the camera-angle cut list — ShotRow.delivery walked in front-time order', () => {
  it('one cut per delivery-bearing row, timed at its within-section front-time, ordered, labelled from the pack', () => {
    const cuts = cameraCutList(doc, chapters, profile, WPM)
    expect(cuts.map((c) => [c.deliveryId, c.label])).toEqual([
      ['delivery.to-camera-1', 'To camera 1'],
      ['delivery.to-camera-2', 'To camera 2'],
    ])
    // row-a is at section a's very start (offset 0); row-b sits one char into section b.
    expect(cuts[0]!.seconds).toBeCloseTo(0, 5)
    expect(cuts[1]!.seconds).toBeCloseTo(20 + runtimeMinutesForText('A', WPM) * 60, 5)
    expect(cuts[1]!.seconds).toBeGreaterThan(20)
  })

  it('a shot is live only for its own passage span, then reverts to the baseline in the gaps (ADR 0076 addendum)', () => {
    const cuts = cameraCutList(doc, chapters, profile, WPM)
    const [a, b] = cuts
    // Live from the start of each shot's passage and across its span…
    expect(activeCameraAt(cuts, a!.seconds)?.deliveryId).toBe('delivery.to-camera-1')
    expect(activeCameraAt(cuts, (a!.seconds + a!.endSeconds) / 2)?.deliveryId).toBe('delivery.to-camera-1')
    expect(activeCameraAt(cuts, b!.seconds)?.deliveryId).toBe('delivery.to-camera-2')
    // …but the passage's out-point is EXCLUSIVE: the moment it ends, nothing is specified, so the
    // preview shows the baseline (A-roll) — NOT the last cut held forever (the bug this fixes).
    expect(activeCameraAt(cuts, a!.endSeconds)).toBeNull() // the gap right after shot a
    expect(activeCameraAt(cuts, b!.endSeconds)).toBeNull() // the last shot no longer holds to the end
    expect(activeCameraAt(cuts, 59)).toBeNull() // deep in the unmarked tail: baseline, not to-camera-2
    expect(activeCameraAt(cuts, -1)).toBeNull() // before the first shot
  })

  it('no cut list at all when the profile declares no delivery vocabulary (availability is DATA)', () => {
    expect(cameraCutList(doc, chapters, null, WPM)).toEqual([])
    const noMarks = { ...profile, deliveryMarks: [] }
    expect(cameraCutList(doc, chapters, noMarks, WPM)).toEqual([])
  })
})

describe('the frame cut list — ShotRow.footageType walked in front-time order (ADR 0076)', () => {
  it('one cut per footage-bearing row, timed at its within-section front-time, ordered, labelled from the pack', () => {
    const cuts = frameCutList(doc, chapters, profile, WPM)
    // Mirrors the camera list one column over: reads `footageType`, not `delivery`. row-c has
    // no footageType, so it records no cut.
    expect(cuts.map((c) => [c.footageTypeId, c.label])).toEqual([
      ['footage.talking-head', 'Talking head'],
      ['footage.stock', 'Stock'],
    ])
    // row-a is at section a's very start (offset 0); row-b sits one char into section b.
    expect(cuts[0]!.seconds).toBeCloseTo(0, 5)
    expect(cuts[1]!.seconds).toBeCloseTo(20 + runtimeMinutesForText('A', WPM) * 60, 5)
    expect(cuts[1]!.seconds).toBeGreaterThan(20)
  })

  it('a shot is live only for its own passage span, then Frame = Auto reverts to the baseline in the gaps (ADR 0076 addendum)', () => {
    const cuts = frameCutList(doc, chapters, profile, WPM)
    const [a, b] = cuts
    expect(activeFrameKindAt(cuts, a!.seconds)?.footageTypeId).toBe('footage.talking-head')
    expect(activeFrameKindAt(cuts, (a!.seconds + a!.endSeconds) / 2)?.footageTypeId).toBe('footage.talking-head')
    expect(activeFrameKindAt(cuts, b!.seconds)?.footageTypeId).toBe('footage.stock')
    expect(activeFrameKindAt(cuts, a!.endSeconds)).toBeNull() // the gap right after shot a
    expect(activeFrameKindAt(cuts, b!.endSeconds)).toBeNull() // the last shot no longer holds to the end
    expect(activeFrameKindAt(cuts, 59)).toBeNull() // deep in the unmarked tail: baseline, not stock
    expect(activeFrameKindAt(cuts, -1)).toBeNull()
  })

  it('no cut list at all when the profile declares no footage vocabulary (availability is DATA)', () => {
    expect(frameCutList(doc, chapters, null, WPM)).toEqual([])
    const noFootage = { ...profile, footageTypes: [] }
    expect(frameCutList(doc, chapters, noFootage, WPM)).toEqual([])
  })
})

describe('Format aspect ratio + default frame kind are DATA per Format (ADR 0076)', () => {
  it('the two video Formats declare their real frame shape', () => {
    // A 9:16 Short must stop previewing inside a 16:9 box — the per-Format-data rule.
    expect(LONG_VIDEO_FORMAT.aspectRatio).toBe('16:9')
    expect(SHORT_VIDEO_FORMAT.aspectRatio).toBe('9:16')
    // The Auto-frame fallback is DATA on the Format, not a string baked into the lens.
    expect(LONG_VIDEO_FORMAT.defaultFrameKind).toBe('footage.talking-head')
  })
})

describe('available layers — a toggle only when the document carries that layer', () => {
  it('reads the four layers from the document, not from a hardcoded four', () => {
    expect(availableLayers(doc, chapters, profile, WPM)).toEqual({
      captions: true,
      'lower-third': true,
      'quote-card': true,
      camera: true,
    })
  })

  it('a document with no shots and no notes offers only captions', () => {
    const bare = { ...doc, deliverables: {} } as unknown as StudioDocument
    expect(availableLayers(bare, chapters, profile, WPM)).toEqual({
      captions: true,
      'lower-third': false,
      'quote-card': false,
      camera: false,
    })
  })

  it('captions fall away too when no section has prose', () => {
    const empty = {
      ...doc,
      sections: [{ id: 'a', title: 'A', body: '' }],
      deliverables: {},
    } as unknown as StudioDocument
    expect(availableLayers(empty, chapters, profile, WPM).captions).toBe(false)
  })
})

describe('previewChapters — the studio’s own chapter clock', () => {
  it('one chapter per section, cumulative starts, the first at 0', () => {
    const built = previewChapters(doc, null, 120)
    expect(built.map((c) => c.sectionId)).toEqual(['a', 'b', 'c'])
    expect(built[0]!.startSeconds).toBe(0)
    for (let i = 1; i < built.length; i += 1) {
      expect(built[i]!.startSeconds).toBeGreaterThanOrEqual(built[i - 1]!.startSeconds)
    }
  })
})

describe('wallClockDriver — the isolation play fallback', () => {
  it('ends immediately with nothing to play', () => {
    let ended = false
    wallClockDriver.start({ fromSeconds: 0, totalSeconds: 0, onFrame: () => {}, onEnd: () => { ended = true } })
    expect(ended).toBe(true)
  })

  it('ends immediately when already at or past the end', () => {
    let ended = false
    wallClockDriver.start({ fromSeconds: 60, totalSeconds: 60, onFrame: () => {}, onEnd: () => { ended = true } })
    expect(ended).toBe(true)
  })
})

describe('activeCaptionCues — per-cue WITHIN-section timing (ADR 0074 addendum, 2026-08-22)', () => {
  /*
   * This is the regression guard for the stuck-overlay bug the owner rejected the shipped
   * player for. The OLD `activeCaptionCues` found which SECTION was showing and then
   * returned `captionsFromSections(...)` for that section's ENTIRE body, unconditionally —
   * every cue the section makes, all at once, unchanging until the next chapter boundary.
   * Every fixture section above is a single short sentence (one cue), which is exactly why
   * that bug shipped with tests green: a one-cue section can't tell "all cues at once" apart
   * from "one cue at a time". This fixture is deliberately a multi-sentence paragraph so the
   * two behaviours diverge, and every assertion below is written to FAIL against the old
   * `return captionsFromSections(...)` shape (which would return all of `allCues`, not one).
   */
  const captionRules = { charactersPerLine: 42, linesPerCaption: 2 }
  const paragraph =
    'The night was cold. The crew waited by the gate. Nothing moved for an hour. Then the alarm went off.'
  const capDoc = {
    id: 'cap-doc',
    title: 'Cap',
    formatId: 'format.long-video',
    status: 'draft',
    sections: [{ id: 'p', title: 'P', body: paragraph }],
    deliverables: {},
  } as unknown as StudioDocument
  // One long, deliberately generous chapter — the fixture only needs a section with a
  // known start and enough duration to hold every cue's own estimated window.
  const capChapters: DerivedChapter[] = [
    { sectionId: 'p', label: 'P', edited: false, startSeconds: 0, durationSeconds: 60, stamp: '00:00' },
  ]

  const allCues = captionsFromSections([{ id: 'p', body: paragraph }], captionRules)

  it('the fixture actually makes several cues, or this test proves nothing', () => {
    expect(allCues.length).toBeGreaterThanOrEqual(3)
  })

  it('shows ONLY the first cue early in the section — not the whole section at once', () => {
    const shown = activeCaptionCues(capDoc, capChapters, 0.1, captionRules, WPM)
    expect(shown.length).toBe(1)
    expect(shown[0]!.index).toBe(allCues[0]!.index)
  })

  it('advancing the clock WITHIN the same section moves to a LATER cue, and the first one is gone', () => {
    // A moment inside the third cue's own within-section window: the first two cues'
    // own estimated durations, chained (the same `frontTimes` construction `preview.ts`
    // uses), plus a hair further in.
    const firstSeconds = runtimeMinutesForText(allCues[0]!.lines.join(' '), WPM) * 60
    const secondSeconds = runtimeMinutesForText(allCues[1]!.lines.join(' '), WPM) * 60
    const intoThirdCue = firstSeconds + secondSeconds + 0.05
    const shown = activeCaptionCues(capDoc, capChapters, intoThirdCue, captionRules, WPM)
    expect(shown.length).toBe(1)
    expect(shown[0]!.index).toBe(allCues[2]!.index)
    expect(shown.some((cue) => cue.index === allCues[0]!.index)).toBe(false)
  })

  it('never shows the whole section’s cues at once, at any sampled instant', () => {
    for (let t = 0; t <= 60; t += 0.5) {
      expect(activeCaptionCues(capDoc, capChapters, t, captionRules, WPM).length).toBeLessThanOrEqual(1)
    }
  })

  it('the last cue ends at its OWN spoken length, leaving a caption-free GAP over held silence (ADR 0078)', () => {
    // The paragraph's total spoken length is far under the chapter's generous 60s clock; the
    // slack is silence. WebVTT says silence is NO cue, not a lingering final caption.
    const totalSpoken = allCues.reduce(
      (sum, cue) => sum + runtimeMinutesForText(cue.lines.join(' '), WPM) * 60,
      0,
    )
    expect(totalSpoken).toBeLessThan(50) // there really is a long silent tail to gap over
    // Just after the last cue's own end — inside the section, but past all the words.
    const inTheGap = totalSpoken + 2
    expect(inTheGap).toBeLessThan(60)
    expect(activeCaptionCues(capDoc, capChapters, inTheGap, captionRules, WPM)).toEqual([])
    // And right at the very end of the section clock — still a gap, not a stretched last cue.
    expect(activeCaptionCues(capDoc, capChapters, 59.5, captionRules, WPM)).toEqual([])
  })

  it('follows a subtitle-language pick: the caption text is the translation, an untranslated section shows none (ADR 0076)', () => {
    // The translation's own words for section p, in the shape `translationSectionBodies` builds.
    const frenchBodies = [{ id: 'p', body: 'La nuit était froide. Personne ne bougeait.' }]
    const shown = activeCaptionCues(capDoc, capChapters, 0.1, captionRules, WPM, frenchBodies)
    expect(shown.length).toBe(1)
    expect(shown[0]!.lines.join(' ')).toContain('nuit')
    // A section the translation carries no text for chunks to no cues — the honest
    // "untranslated section shows no captions" behaviour, the same the deliverable has.
    const empty = activeCaptionCues(capDoc, capChapters, 0.1, captionRules, WPM, [{ id: 'p', body: '' }])
    expect(empty).toEqual([])
  })
})
