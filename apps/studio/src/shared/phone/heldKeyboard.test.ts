/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { dropKeyboard, holdKeyboard, keyboardHeld } from './heldKeyboard'

afterEach(() => (dropKeyboard(), vi.useRealTimers()))

describe('the keyboard for a page that is still coming (ADR 0262)', () => {
  it('has the focus at once and gives over what was typed in it', () => {
    holdKeyboard()
    expect(keyboardHeld()).toBe(true)
    ;(document.activeElement as HTMLTextAreaElement).value = 'one line\nanother'
    expect(dropKeyboard()).toBe('one line\nanother')
    expect(keyboardHeld()).toBe(false)
    expect(document.querySelector('textarea')).toBeNull()
  })
  it('lets the keyboard go when no page comes', () => {
    vi.useFakeTimers()
    holdKeyboard()
    vi.advanceTimersByTime(10_000)
    expect(document.querySelector('textarea')).toBeNull()
  })
})
