import { describe, expect, it } from 'vitest'
import {
  captureDurableTextRange,
  detachDurableTextRange,
  durableTextRangeIntegrity,
  reanchorDurableTextRange,
  reattachDurableTextRange,
  UNRESOLVED_STATES,
} from './textRange'

describe('durable text range substrate', () => {
  it('captures UTF-16 ranges only at grapheme boundaries', () => {
    expect(captureDurableTextRange('a👩🏽‍💻b', 1, 8, 'a')).toMatchObject({ quote: '👩🏽‍💻', state: 'attached' })
    expect(captureDurableTextRange('a👩🏽‍💻b', 1, 2, 'a')).toBeNull()
    expect(captureDurableTextRange('e\u0301lan', 0, 1, 'a')).toBeNull()
  })

  it('reanchors only a uniquely context-supported occurrence', () => {
    const anchor = captureDurableTextRange('before foo after', 7, 10, 'a')!
    expect(reanchorDurableTextRange(anchor, 'new before foo after')).toMatchObject({ start: 11, state: 'attached' })
    expect(reanchorDurableTextRange(anchor, 'foo / foo')).toMatchObject({ state: 'detached' })
    const contextFree = captureDurableTextRange('foo', 0, 3, 'b')!
    expect(reanchorDurableTextRange(contextFree, 'before foo after')).toMatchObject({ state: 'detached' })
  })

  it('detaches explicitly and manually reattaches while preserving identity', () => {
    const anchor = captureDurableTextRange('one two', 4, 7, 'stable')!
    const detached = detachDurableTextRange(anchor)
    const pinned = reattachDurableTextRange(detached, 'three two', 6, 9)
    expect(pinned).toMatchObject({ id: 'stable', quote: 'two', state: 'attached' })
    expect(durableTextRangeIntegrity(pinned!, 'three two')).toEqual([])
  })
})

describe('CORE-014 — the one shared "unresolved state" vocabulary (ADR 0079)', () => {
  it('names each of the seven canonical words exactly once', () => {
    expect(UNRESOLVED_STATES).toEqual([
      'disputed',
      'ambiguous',
      'incomplete',
      'detached',
      'unavailable',
      'withdrawn',
      'unknown',
    ])
    expect(new Set(UNRESOLVED_STATES).size).toBe(UNRESOLVED_STATES.length)
  })

  it('is the same word a detached anchor already carries', () => {
    const anchor = captureDurableTextRange('one two', 0, 3, 'a')!
    const detached = detachDurableTextRange(anchor)
    expect(UNRESOLVED_STATES).toContain(detached.state)
  })
})
