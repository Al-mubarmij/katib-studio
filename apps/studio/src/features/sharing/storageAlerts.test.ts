/**
 * The two alerts for room on the account are each due once as their line is crossed, and due
 * again only after room was made (ACCT-7; `a-limit-on-use.md` step 4).
 */
import { describe, expect, it } from 'vitest'
import { LIMITS_ON_USE, storageLevel } from '@katib/core/sharedProject/limits'
import type { KeyValueStore } from '@/shared/persistence/studioStorage'
import { STORAGE_TOLD_KEY, storageAlertDue } from './storageAlerts'

const LIMIT = LIMITS_ON_USE.storageBytes
const at = (share: number) => ({ usage: Math.round(LIMIT * share), limit: LIMIT })

function viewState(): KeyValueStore & { kept: Map<string, string> } {
  const kept = new Map<string, string>()
  return { kept, get: (key) => kept.get(key) ?? null, set: (key, value) => void kept.set(key, value) }
}

describe('how full the account is', () => {
  it('is low from nine tenths of the limit and full at the limit', () => {
    expect(storageLevel(at(0))).toBe('room')
    expect(storageLevel({ usage: LIMIT * 0.9 - 1, limit: LIMIT })).toBe('room')
    expect(storageLevel({ usage: LIMIT * 0.9, limit: LIMIT })).toBe('low')
    expect(storageLevel({ usage: LIMIT - 1, limit: LIMIT })).toBe('low')
    expect(storageLevel({ usage: LIMIT, limit: LIMIT })).toBe('full')
    expect(storageLevel({ usage: LIMIT + 5, limit: LIMIT })).toBe('full')
  })
})

describe('the storage alerts', () => {
  it('says nothing while there is room', () => {
    const state = viewState()
    expect(storageAlertDue(state, at(0.5))).toBeNull()
    expect(state.kept.size).toBe(0)
  })

  it('says low once, then full once, however often the numbers are read', () => {
    const state = viewState()
    expect(storageAlertDue(state, at(0.92))).toBe('low')
    expect(storageAlertDue(state, at(0.93))).toBeNull()
    expect(storageAlertDue(state, at(0.99))).toBeNull()
    expect(storageAlertDue(state, at(1))).toBe('full')
    expect(storageAlertDue(state, at(1.01))).toBeNull()
  })

  it('goes straight to full for an account first read at its limit', () => {
    const state = viewState()
    expect(storageAlertDue(state, at(1))).toBe('full')
    // Room made, but still low: nothing is said on the way down.
    expect(storageAlertDue(state, at(0.95))).toBeNull()
    expect(storageAlertDue(state, at(1))).toBe('full')
  })

  it('says low again after room was made and the line is crossed again', () => {
    const state = viewState()
    expect(storageAlertDue(state, at(0.95))).toBe('low')
    expect(storageAlertDue(state, at(0.4))).toBeNull()
    expect(state.kept.get(STORAGE_TOLD_KEY)).toBe('')
    expect(storageAlertDue(state, at(0.95))).toBe('low')
  })
})
