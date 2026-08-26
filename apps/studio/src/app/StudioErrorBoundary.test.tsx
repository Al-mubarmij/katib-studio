/**
 * THE STUDIO'S ONE TOP-LEVEL ERROR BOUNDARY (ADR 0128).
 *
 * The standard React Testing Library pattern for an error boundary: a child that
 * throws on render, wrapped in the boundary, asserting the fallback renders instead of
 * the blank page React would otherwise leave behind. React logs the thrown error to
 * the console twice on its own (once from the render, once from its own internal
 * recovery attempt) on top of this boundary's own `componentDidCatch` log — all
 * expected noise for this one test, suppressed the same way
 * `StudioProvider.pwaUpdate.test.tsx`'s registration-failure test already does.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { StudioErrorBoundary } from './StudioErrorBoundary'

let host: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root?.unmount())
  host.remove()
  root = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** Throws on render, on demand — the standard way to exercise a boundary in a test. */
function Bomb({ throwNow }: { throwNow: boolean }) {
  if (throwNow) throw new Error('boom')
  return <div className="still-here">Never crashed</div>
}

describe('the studio error boundary', () => {
  it('renders its children untouched when nothing throws', () => {
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow={false} />
        </StudioErrorBoundary>,
      )
    })
    expect(host.querySelector('.still-here')?.textContent).toBe('Never crashed')
    expect(host.querySelector('.studio-crash')).toBeNull()
  })

  it('catches a render-time throw and shows the fallback, with the reload action present', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow />
        </StudioErrorBoundary>,
      )
    })
    expect(host.querySelector('.still-here')).toBeNull()
    const fallback = host.querySelector('.studio-crash')
    expect(fallback).not.toBeNull()
    expect(fallback?.textContent).toContain('Your last save is safe on this device.')
    const reload = host.querySelector<HTMLButtonElement>('.studio-crash__reload')
    expect(reload).not.toBeNull()
    expect(reload?.textContent).toBe('Reload')
    expect(consoleError).toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('the reload action calls window.location.reload, and nothing else', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const reloadSpy = vi.fn()
    const originalLocation = window.location
    Object.defineProperty(window, 'location', {
      configurable: true,
      value: { ...originalLocation, reload: reloadSpy },
    })
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow />
        </StudioErrorBoundary>,
      )
    })
    act(() => {
      host.querySelector<HTMLButtonElement>('.studio-crash__reload')!.click()
    })
    expect(reloadSpy).toHaveBeenCalledOnce()
    Object.defineProperty(window, 'location', { configurable: true, value: originalLocation })
    consoleError.mockRestore()
  })

  it('never offers a "clear local data" escape hatch — deliberately not built (ADR 0128)', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow />
        </StudioErrorBoundary>,
      )
    })
    const buttons = [...host.querySelectorAll('button')].map((b) => b.textContent)
    expect(buttons).toEqual(['Reload'])
    expect(host.querySelector('textarea')).toBeNull()
    consoleError.mockRestore()
  })

  it('is axe-clean on the fallback render (ADR 0123)', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow />
        </StudioErrorBoundary>,
      )
    })
    await expectAxeClean(host)
    consoleError.mockRestore()
  })
})
