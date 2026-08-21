import { describe, expect, it } from 'vitest'
import { spyTopmost, spyUpdate } from './scrollSpy'

/**
 * The scroll-spy defect, pinned (2026-08-21). An IntersectionObserver callback
 * reports only the entries whose intersection CHANGED; the first implementation
 * reduced over those entries alone, which failed in both directions:
 *  · a section leaving as the only change → empty list → stale answer forever
 *  · a lower section entering while a higher one still intersects → "topmost
 *    among the changes" names the lower one
 * Both cases are asserted here against the tracked-set shape that replaced it.
 * (jsdom has no IntersectionObserver and no layout, so the logic is what a test
 * can honestly pin — HANDOFF working constraint 7.)
 */
describe('the scroll-spy resolves from everything intersecting, not the deltas', () => {
  const tops =
    (order: Record<string, number>) =>
    (id: string): number =>
      order[id] ?? Infinity

  it('keeps answering when a section leaves as the only change (the stale-Hook case)', () => {
    const intersecting = new Set<string>()
    spyUpdate(intersecting, [
      { id: 'hook', isIntersecting: true },
      { id: 'context', isIntersecting: true },
    ])
    // Hook scrolls out; the callback reports ONLY the exit. The old reduce-over-
    // entries returned early here and the answer froze on Hook for good.
    spyUpdate(intersecting, [{ id: 'hook', isIntersecting: false }])
    expect(spyTopmost(intersecting, tops({ context: 40 }))).toBe('context')
  })

  it('a lower section entering does not beat a higher one already in the band', () => {
    const intersecting = new Set<string>()
    spyUpdate(intersecting, [{ id: 'hook', isIntersecting: true }])
    // Context enters while Hook still intersects — the callback carries only
    // Context, but Hook is higher and must stay the answer.
    spyUpdate(intersecting, [{ id: 'context', isIntersecting: true }])
    expect(spyTopmost(intersecting, tops({ hook: -700, context: 264 }))).toBe('hook')
  })

  it('answers null when nothing intersects, so the caller keeps its last answer', () => {
    const intersecting = new Set<string>()
    spyUpdate(intersecting, [{ id: 'hook', isIntersecting: true }])
    spyUpdate(intersecting, [{ id: 'hook', isIntersecting: false }])
    expect(spyTopmost(intersecting, tops({}))).toBeNull()
  })

  it('ignores elements that carry no section id', () => {
    const intersecting = new Set<string>()
    spyUpdate(intersecting, [
      { id: null, isIntersecting: true },
      { id: 'cta', isIntersecting: true },
    ])
    expect(spyTopmost(intersecting, tops({ cta: 10 }))).toBe('cta')
  })
})
