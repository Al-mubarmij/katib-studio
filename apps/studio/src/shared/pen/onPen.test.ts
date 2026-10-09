import { afterEach, describe, expect, it, vi } from 'vitest'
import { onPen } from './onPen'

/** A window that answers the two questions `onPen` asks. */
function windowWith(answers: { coarse: boolean; fineBeside: boolean }) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    media: query,
    matches: query === '(pointer: coarse)' ? answers.coarse : query === '(any-pointer: fine)' ? answers.fineBeside : false,
  }))
}

function pointerOver(pointerType: string) {
  const event = new MouseEvent('pointerover', { bubbles: true })
  Object.defineProperty(event, 'pointerType', { value: pointerType })
  document.body.dispatchEvent(event)
}

afterEach(() => vi.unstubAllGlobals())

describe('where a pen exists (ADR 0252 point 3)', () => {
  it('a desk fetches nothing, and listens for nothing, even when a pen event arrives', () => {
    windowWith({ coarse: false, fineBeside: true })
    const run = vi.fn()
    const stop = onPen(run)
    pointerOver('pen')
    expect(run).not.toHaveBeenCalled()
    stop()
  })

  it('a touch screen with a fine pointer beside it runs at once: the iPad says a stylus is connected before the first stroke', () => {
    windowWith({ coarse: true, fineBeside: true })
    const run = vi.fn()
    onPen(run)
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('a touch screen alone waits for a pen, runs once at its first event, and a finger does not count', () => {
    windowWith({ coarse: true, fineBeside: false })
    const run = vi.fn()
    onPen(run)
    pointerOver('touch')
    pointerOver('mouse')
    expect(run).not.toHaveBeenCalled()
    pointerOver('pen')
    pointerOver('pen')
    expect(run).toHaveBeenCalledTimes(1)
  })

  it('stopped before a pen came, it never runs', () => {
    windowWith({ coarse: true, fineBeside: false })
    const run = vi.fn()
    onPen(run)()
    pointerOver('pen')
    expect(run).not.toHaveBeenCalled()
  })
})
