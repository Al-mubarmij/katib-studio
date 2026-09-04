import { describe, expect, it } from 'vitest'
import {
  GRAPHIC_HOLD_FALLBACK_SECONDS,
  graphicWindows,
  handoffSpans,
  shotCoverage,
  spanChapters,
  spanWithinSection,
  withinSectionSeconds,
} from './derivedSpans'
import { shortEnd, shortPosition } from './deliverableExports'
import {
  createScreenNote,
  createShotRow,
  sectionFrontTimeSeconds,
  sectionPlayableRuntimeMinutes,
  setScreenNoteHoldSeconds,
  type StudioDocument,
} from './document'
import { deliverablesOf } from './documentDeliverables'
import { formatFrontTime } from './packaging'
import { spanEndSeconds } from './runtime'
import { spokenWpm } from './targets'
import { type Format } from './types'

const NOW = '2026-09-03T00:00:00.000Z'

const SPOKEN: Format = {
  id: 'format.long-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150,
  editorSurface: 'teleprompter',
  structureTemplate: [],
  timelineLanes: ['sections', 'held-beats'],
  previewLenses: [],
  shipPresets: [],
  deliverableSetIds: ['publish.long-video'],
  repurposeTargets: [],
  methodTags: [],
}

const words = (count: number): string =>
  Array.from({ length: count }, (_, index) => `word${index}`).join(' ')

function doc(): StudioDocument {
  return {
    id: 'doc-1',
    title: 'Why Chernobyl Exploded',
    formatId: SPOKEN.id,
    status: 'draft',
    sections: [
      { id: 's1', title: 'Hook', body: words(150) },
      { id: 's2', title: 'Context', body: words(300) },
    ],
    createdAt: NOW,
    updatedAt: NOW,
  }
}

/**
 * THE SPAN DERIVER (ADR 0172) — the arithmetic every timed hand-off file reads.
 *
 * The within-section arithmetic itself has been proved since ADR 0078 (it is the same
 * code, moved down from the preview lens, and `apps/studio`'s `preview.test.ts` still
 * exercises it through the re-export). What is new — and what these prove — is that ONE
 * function now hands the same clock to the packet and to the screen, and that the four
 * maps it returns agree with the shipped per-record derivations they sit beside.
 */
describe('handoffSpans — one clock, four maps', () => {
  it('a section’s span starts where `shortPosition` says and ends where `shortEnd` says', () => {
    // The non-drift claim, stated as the equality it rests on: the Shorts file counts a
    // Short's position with `sectionFrontTimeSeconds` and this map is built from the same
    // walk, so the file's "Appears at"/"Ends at" and the hand-off page's stamp are two
    // readings of one clock, never two clocks (ADR 0051).
    const document = doc()
    const spans = handoffSpans(document, SPOKEN)
    for (const section of document.sections) {
      const span = spans.sections.get(section.id)!
      expect(formatFrontTime(span.start)).toBe(shortPosition(document, section.id, SPOKEN))
      expect(formatFrontTime(spanEndSeconds(span))).toBe(shortEnd(document, section.id, SPOKEN))
    }
  })

  it('a section’s span agrees with the chapter list built at the same pace', () => {
    const document = doc()
    const wpm = spokenWpm(document, SPOKEN, undefined)
    const spans = handoffSpans(document, SPOKEN)
    for (const chapter of spanChapters(document, SPOKEN, wpm)) {
      const span = spans.sections.get(chapter.sectionId)!
      expect(span.start).toBeCloseTo(chapter.startSeconds, 6)
    }
    // And with the shipped per-section reader the Inspector uses.
    const first = document.sections[0]!
    expect(spans.sections.get(first.id)!.duration).toBeCloseTo(
      sectionPlayableRuntimeMinutes(document, first, wpm, SPOKEN) * 60,
      6,
    )
    expect(spans.sections.get(first.id)!.start).toBeCloseTo(
      sectionFrontTimeSeconds(document, first, wpm, SPOKEN),
      6,
    )
  })

  it('a shot’s span is DERIVED — the spoken length of the words it is anchored to', () => {
    const document = createShotRow(doc(), 's2', 0, 6, { rowId: 'r1', anchorId: 'a1', now: NOW })
    const spans = handoffSpans(document, SPOKEN)
    const span = spans.shots.get('r1')!
    const wpm = spokenWpm(document, SPOKEN, undefined)
    const chapters = spanChapters(document, SPOKEN, wpm)
    const section = chapters.find((chapter) => chapter.sectionId === 's2')!
    const within = spanWithinSection(document.sections[1]!.body, 0, 6, wpm, section.durationSeconds)
    expect(span.start).toBeCloseTo(section.startSeconds + within.start, 6)
    expect(span.duration).toBeCloseTo(within.duration, 6)
    // The same entries `shotCoverage` returns, keyed by row id.
    expect(shotCoverage(document, chapters, wpm).map((entry) => entry.id)).toEqual(['r1'])
  })

  it('a graphic’s span is AUTHORED — the writer’s hold, else the pack’s, never a word count', () => {
    let document = createScreenNote(doc(), 's1', 0, 6, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    expect(handoffSpans(document, SPOKEN, undefined, 4).lowerThirds.get('n1')!.duration).toBeCloseTo(4, 6)
    // No pack number in scope falls back to core's own constant rather than to nothing.
    expect(handoffSpans(document, SPOKEN).lowerThirds.get('n1')!.duration).toBeCloseTo(
      GRAPHIC_HOLD_FALLBACK_SECONDS,
      6,
    )
    document = setScreenNoteHoldSeconds(document, 'n1', 9)
    expect(handoffSpans(document, SPOKEN, undefined, 4).lowerThirds.get('n1')!.duration).toBeCloseTo(9, 6)
  })

  it('a hold that would outlive its section is truncated at the section’s own end', () => {
    // One short section: at 150 wpm its 50 words run 20 seconds, so a 600-second hold
    // cannot fit inside it and is cut to the section's own end.
    const tiny: StudioDocument = { ...doc(), sections: [{ id: 's1', title: 'Hook', body: words(50) }] }
    const document = createScreenNote(tiny, 's1', 0, 3, 'quote-card', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    const spans = handoffSpans(document, SPOKEN, undefined, 600)
    const section = spans.sections.get('s1')!
    expect(spanEndSeconds(spans.quoteCards.get('n1')!)).toBeCloseTo(spanEndSeconds(section), 6)
  })

  it('a record whose section is gone gets NO entry — the file says so rather than guessing', () => {
    const document = createShotRow(doc(), 's2', 0, 6, { rowId: 'r1', anchorId: 'a1', now: NOW })
    const orphan: StudioDocument = { ...document, sections: [document.sections[0]!] }
    expect(deliverablesOf(orphan).shots).toHaveLength(1)
    expect(handoffSpans(orphan, SPOKEN).shots.has('r1')).toBe(false)
  })

  it('withinSectionSeconds is exactly the span’s start — one arithmetic, not two', () => {
    const body = doc().sections[0]!.body
    expect(withinSectionSeconds(body, 30, 150, 60)).toBeCloseTo(
      spanWithinSection(body, 30, 30, 150, 60).start,
      6,
    )
  })

  it('graphicWindows keys by the note’s own id, both kinds, independently', () => {
    let document = createScreenNote(doc(), 's1', 0, 6, 'lower-third', {
      noteId: 'n1',
      anchorId: 'a1',
      now: NOW,
    })
    document = createScreenNote(document, 's1', 0, 6, 'quote-card', {
      noteId: 'n2',
      anchorId: 'a2',
      now: NOW,
    })
    const wpm = spokenWpm(document, SPOKEN, undefined)
    const chapters = spanChapters(document, SPOKEN, wpm)
    expect([...graphicWindows(document, chapters, 'lower-third', wpm).keys()]).toEqual(['n1'])
    expect([...graphicWindows(document, chapters, 'quote-card', wpm).keys()]).toEqual(['n2'])
  })
})
