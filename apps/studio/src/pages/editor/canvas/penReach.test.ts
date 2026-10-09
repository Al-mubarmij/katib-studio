import { describe, expect, it } from 'vitest'
import { reachFor } from './penReach'

/**
 * The arithmetic of the reach (ADR 0252 point 2). The boxes themselves are real-browser
 * work, since jsdom lays nothing out: `e2e/tablet-pen.spec.ts` measures them in WebKit and
 * Chromium at both tablet windows, in English and Arabic.
 */
describe('how far the editable box is carried (ADR 0252, PEN-1)', () => {
  it('on a short page, to the end of the visible page: the numbers measured at 744×1133 on 2026-10-09', () => {
    // The page is shown from 89 to 1133, the column ends at 733, the writing at 605.
    expect(reachFor({ page: 1133, column: 733, writing: 605 })).toBe(528)
  })

  it('on a page longer than the window, to the end of the column and no further, so nothing new scrolls', () => {
    expect(reachFor({ page: 1133, column: 2400, writing: 2272 })).toBe(128)
  })

  it('never past the end: a part of a pixel is dropped, not rounded up', () => {
    expect(reachFor({ page: 1133.6, column: 700, writing: 605.2 })).toBe(528)
  })

  it('nothing where the writing already reaches the end', () => {
    expect(reachFor({ page: 1133, column: 900, writing: 1133 })).toBe(0)
    expect(reachFor({ page: 1133, column: 900, writing: 1400 })).toBe(0)
  })
})
