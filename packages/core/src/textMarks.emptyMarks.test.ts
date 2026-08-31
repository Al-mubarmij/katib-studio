import { describe, expect, it, vi } from 'vitest'

/**
 * ADR 0153, Unit 1(a): `normaliseTextMarks` with NO marks must return `[]` without
 * touching `graphemeBoundaries` at all — the canvas echo guard fingerprints every
 * section on every keystroke through it, and most sections carry no formatting, so
 * before the early return this was the dominant fill traffic of the boundary cache.
 *
 * The short-circuit is proven STRUCTURALLY, not by timing: this file's mock makes the
 * boundary pass throw, so an empty-marks call that still returns `[]` cannot have
 * reached it — and the positive control (one real mark) proves the mock is live on
 * exactly the path being guarded, so a green run can never mean "the mock wasn't
 * wired". Its own test file, because the mock must not leak into the real-boundary
 * tests in `textMarks.test.ts`.
 */
vi.mock('./textRange', () => ({
  graphemeBoundaries: () => {
    throw new Error('graphemeBoundaries reached on the empty-marks path')
  },
  nearestBoundaryAtOrBefore: () => {
    throw new Error('nearestBoundaryAtOrBefore reached on the empty-marks path')
  },
  nearestBoundaryAtOrAfter: () => {
    throw new Error('nearestBoundaryAtOrAfter reached on the empty-marks path')
  },
}))

import { normaliseTextMarks } from './textMarks'

describe('normaliseTextMarks — the empty-marks early return (ADR 0153)', () => {
  it('returns [] for empty marks without computing grapheme boundaries', () => {
    expect(normaliseTextMarks([], 'plain body of an unmarked section')).toEqual([])
    expect(normaliseTextMarks([], '')).toEqual([])
    expect(normaliseTextMarks([], 'مرحبا بك في هذا الاختبار')).toEqual([])
  })

  it('positive control: a real mark DOES reach the boundary pass (the mock is live)', () => {
    expect(() =>
      normaliseTextMarks([{ kind: 'bold', start: 0, end: 4 }], 'four words here'),
    ).toThrow('empty-marks path')
  })
})
