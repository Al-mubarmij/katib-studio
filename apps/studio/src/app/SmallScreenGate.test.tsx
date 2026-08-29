import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SmallScreenGate } from './SmallScreenGate'

/**
 * ADR 0150 — the small-screen gate's contract, pinned from both sides:
 * it walls a phone-shaped screen ONLY when the deployment build opts in, and it can
 * never leak into dev, unit tests, or the e2e bundle (which set no flag). The
 * load-bearing assertion is the flag-off one — flag unset, narrow screen, app still
 * renders — because that is what keeps the Pixel-7 e2e project and the mobile build
 * (ADR 0110) alive behind the gate.
 */

let container: HTMLDivElement
let root: Root | null = null

function stubMatchMedia(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockReturnValue({
      matches,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  )
}

function mount(node: Parameters<Root['render']>[0]) {
  root = createRoot(container)
  act(() => root?.render(node))
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  vi.unstubAllGlobals()
})

describe('SmallScreenGate (ADR 0150)', () => {
  it('gates a compact screen when enabled: the notice shows, the app does not', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled>
        <div data-testid="the-app" />
      </SmallScreenGate>,
    )
    expect(container.querySelector('h1')?.textContent).toMatch(/needs a larger screen/i)
    expect(container.querySelector('[data-testid="the-app"]')).toBeNull()
  })

  it('passes a wide screen through untouched even when enabled', () => {
    stubMatchMedia(false)
    mount(
      <SmallScreenGate enabled>
        <div data-testid="the-app" />
      </SmallScreenGate>,
    )
    expect(container.querySelector('[data-testid="the-app"]')).not.toBeNull()
    expect(container.querySelector('.small-screen-gate')).toBeNull()
  })

  it('NEVER gates when the build flag is off — a narrow dev/e2e viewport keeps the app', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled={false}>
        <div data-testid="the-app" />
      </SmallScreenGate>,
    )
    expect(container.querySelector('[data-testid="the-app"]')).not.toBeNull()
    expect(container.querySelector('.small-screen-gate')).toBeNull()
  })

  it('defaults to OFF in this environment: no flag, no gate, even on a compact screen', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate>
        <div data-testid="the-app" />
      </SmallScreenGate>,
    )
    expect(container.querySelector('[data-testid="the-app"]')).not.toBeNull()
  })

  it('speaks both languages on the wall, Arabic marked with its own lang and dir', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled>
        <div />
      </SmallScreenGate>,
    )
    const arabic = container.querySelector('p[lang="ar"]')
    expect(arabic).not.toBeNull()
    expect(arabic?.getAttribute('dir')).toBe('rtl')
  })
})
