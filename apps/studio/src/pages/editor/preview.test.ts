import { describe, expect, it } from 'vitest'
import { type DerivedChapter, type StudioDocument } from '@katib/core'
import { listDeliverablesProfiles } from '@katib/packs'
import {
  GRAPHIC_WINDOW_SECONDS,
  activeCameraAt,
  availableLayers,
  cameraCutList,
  graphicOverlays,
  isActiveAt,
  previewChapters,
  seekPercent,
  seekTimeFromPercent,
  wallClockDriver,
} from './preview'

const profile = listDeliverablesProfiles().find((p) => p.deliveryMarks.length > 0)!

/** A valid RangeAnchor literal — enough to survive `deliverablesOf`'s re-parse (`isAnchor`). */
const anchor = (sectionId: string, start: number, id: string) => ({
  id,
  sectionId,
  quote: 'x',
  start,
  end: start + 1,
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
      { id: 'row-a', anchor: anchor('a', 0, 'sh-a'), footageType: '', visual: '', source: '', notes: '', delivery: 'delivery.to-camera-1' },
      { id: 'row-b', anchor: anchor('b', 1, 'sh-b'), footageType: '', visual: '', source: '', notes: '', delivery: 'delivery.to-camera-2' },
      { id: 'row-c', anchor: anchor('c', 0, 'sh-c'), footageType: '', visual: '', source: '', notes: '' }, // no delivery → no cut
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

describe('graphic overlays — anchor front-time start + the cited bounded window', () => {
  it('a lower third is up for GRAPHIC_WINDOW_SECONDS from its section start, and not outside it', () => {
    const lt = graphicOverlays(doc, chapters, 'lower-third')[0]!
    expect(lt.startSeconds).toBe(20) // section b's start
    expect(lt.endSeconds).toBe(20 + GRAPHIC_WINDOW_SECONDS)
    expect(isActiveAt(lt, 20)).toBe(true)
    expect(isActiveAt(lt, 24.9)).toBe(true)
    expect(isActiveAt(lt, 25)).toBe(false) // the window is half-open
    expect(isActiveAt(lt, 19.9)).toBe(false)
  })

  it('a quote card takes its own kind and its own section start', () => {
    const quotes = graphicOverlays(doc, chapters, 'quote-card')
    expect(quotes.map((q) => q.note.kind)).toEqual(['quote-card'])
    expect(quotes[0]!.startSeconds).toBe(40) // section c's start
  })

  it('drops a note whose anchor section has no clock', () => {
    const orphan = { ...doc, deliverables: { screenNotes: [
      { id: 'lt-x', kind: 'lower-third', anchor: anchor('missing', 0, 'a-x'), primary: 'X', secondary: 'Y', createdAt: '' },
    ] } } as unknown as StudioDocument
    expect(graphicOverlays(orphan, chapters, 'lower-third')).toEqual([])
  })
})

describe('the camera-angle cut list — ShotRow.delivery walked in front-time order', () => {
  it('one cut per delivery-bearing row, timed at its section start, ordered, labelled from the pack', () => {
    const cuts = cameraCutList(doc, chapters, profile)
    expect(cuts.map((c) => [c.seconds, c.deliveryId, c.label])).toEqual([
      [0, 'delivery.to-camera-1', 'To camera 1'],
      [20, 'delivery.to-camera-2', 'To camera 2'],
    ])
  })

  it('the live angle is the last cut at or before the instant, persisting between cuts', () => {
    const cuts = cameraCutList(doc, chapters, profile)
    expect(activeCameraAt(cuts, 0)?.deliveryId).toBe('delivery.to-camera-1')
    expect(activeCameraAt(cuts, 10)?.deliveryId).toBe('delivery.to-camera-1') // persists
    expect(activeCameraAt(cuts, 20)?.deliveryId).toBe('delivery.to-camera-2')
    expect(activeCameraAt(cuts, 59)?.deliveryId).toBe('delivery.to-camera-2') // persists to the end
    expect(activeCameraAt(cuts, -1)).toBeNull()
  })

  it('no cut list at all when the profile declares no delivery vocabulary (availability is DATA)', () => {
    expect(cameraCutList(doc, chapters, null)).toEqual([])
    const noMarks = { ...profile, deliveryMarks: [] }
    expect(cameraCutList(doc, chapters, noMarks)).toEqual([])
  })
})

describe('available layers — a toggle only when the document carries that layer', () => {
  it('reads the four layers from the document, not from a hardcoded four', () => {
    expect(availableLayers(doc, chapters, profile)).toEqual({
      captions: true,
      'lower-third': true,
      'quote-card': true,
      camera: true,
    })
  })

  it('a document with no shots and no notes offers only captions', () => {
    const bare = { ...doc, deliverables: {} } as unknown as StudioDocument
    expect(availableLayers(bare, chapters, profile)).toEqual({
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
    expect(availableLayers(empty, chapters, profile).captions).toBe(false)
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
