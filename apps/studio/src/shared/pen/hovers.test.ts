import { describe, expect, it } from 'vitest'
import { hovers } from './hovers'

describe('what hovers (ADR 0252 point 4)', () => {
  it('a mouse, whatever its buttons', () => {
    expect(hovers({ pointerType: 'mouse', buttons: 0 })).toBe(true)
    expect(hovers({ pointerType: 'mouse', buttons: 1 })).toBe(true)
  })

  it('a pen held over the glass: Safari sends it with no button down', () => {
    expect(hovers({ pointerType: 'pen', buttons: 0 })).toBe(true)
  })

  it('not a pen on the glass: WebKit gives its events a button down', () => {
    expect(hovers({ pointerType: 'pen', buttons: 1 })).toBe(false)
  })

  it('never a finger', () => {
    expect(hovers({ pointerType: 'touch', buttons: 0 })).toBe(false)
    expect(hovers({ pointerType: 'touch', buttons: 1 })).toBe(false)
  })
})
