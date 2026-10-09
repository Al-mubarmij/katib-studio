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
import { StudioErrorBoundary, markPreloadError, markWorkOnTheAccount } from './StudioErrorBoundary'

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

  it('an ordinary crash says "Something went wrong", never the update explanation', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow />
        </StudioErrorBoundary>,
      )
    })
    expect(host.querySelector('h1')?.textContent).toBe('Something went wrong')
    expect(host.textContent).not.toContain('may have been updated')
    consoleError.mockRestore()
  })

  /**
   * LAST in this file on purpose: `markPreloadError()` writes module-level state (a
   * timestamp with a 10-second window), so a crash rendered after it in ANY test of
   * this file would read as a preload failure too. ADR 0130: a failed lazy-chunk
   * import fires `vite:preloadError` (wired to `markPreloadError` in `main.tsx`) and
   * then throws to THIS boundary — the fallback, not a notice, is where the writer
   * learns why, because the crash unmounts the notice slot itself (proved live
   * against the built bundle with the chunk file removed).
   */
  it('a crash right after vite:preloadError names the real cause and offers the reload (ADR 0130)', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    markPreloadError()
    act(() => {
      root?.render(
        <StudioErrorBoundary>
          <Bomb throwNow />
        </StudioErrorBoundary>,
      )
    })
    expect(host.querySelector('h1')?.textContent).toBe('Part of the studio could not load')
    expect(host.textContent).toContain('may have been updated since this page opened')
    // The safety sentence and the one action hold in this variant too.
    expect(host.textContent).toContain('Your last save is safe on this device.')
    expect(host.querySelector<HTMLButtonElement>('.studio-crash__reload')?.textContent).toBe(
      'Reload',
    )
    consoleError.mockRestore()
  })

  it('says what is true of where the work is kept: signed in, nothing is offered back (ACCT-5)', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    markWorkOnTheAccount(true)
    try {
      act(() => {
        root?.render(
          <StudioErrorBoundary>
            <Bomb throwNow />
          </StudioErrorBoundary>,
        )
      })
      const text = host.querySelector('.studio-crash')?.textContent ?? ''
      expect(text).toContain('The projects on your account are saved as they change. Reload the page.')
      expect(text).not.toContain('Your last save')
      expect(text).not.toContain('offer to bring it back')
    } finally {
      markWorkOnTheAccount(false)
      consoleError.mockRestore()
    }
  })

  it('on a signed-out phone, where the studio takes the backup in itself, it offers nothing back either', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('matchMedia', (query: string) => ({ matches: query.includes('37.5rem') }))
    try {
      act(() => {
        root?.render(
          <StudioErrorBoundary>
            <Bomb throwNow />
          </StudioErrorBoundary>,
        )
      })
      const text = host.querySelector('.studio-crash')?.textContent ?? ''
      expect(text).toContain('Your last save is safe on this device. Reload the page.')
      expect(text).not.toContain('offer to bring it back')
    } finally {
      vi.unstubAllGlobals()
      consoleError.mockRestore()
    }
  })
})
