import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SmallScreenGate } from './SmallScreenGate'
import { createBrowserStorage, StudioStorageContext } from '@/shared/persistence/studioStorage'

/**
 * ADR 0150 + addendum — the small-screen gate's contract, pinned from both sides:
 * it walls a phone-shaped screen ONLY when the deployment build opts in (the
 * flag-off-narrow-screen case keeps the Pixel-7 e2e project and the mobile build
 * alive behind it), and the wall itself is one line in ONE language at a time —
 * browser-language first visit, a button to switch, the choice remembered.
 *
 * T1-8 (ADR 0235 §4): the remembered choice now goes through the storage door's
 * `viewState` member (`shared/persistence/studioStorage.ts`) instead of `localStorage`
 * directly — every `mount()` below wraps the writer's own real door
 * (`createBrowserStorage()`, real `localStorage` underneath, unchanged), the same tree
 * `main.tsx` puts above `SmallScreenGate` for the writer. A guest's tab (no provider at
 * all) is the OTHER path this component takes — see `SmallScreenGate.tsx`'s own doc —
 * and is not this file's concern.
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
  const storage = createBrowserStorage()
  act(() =>
    root?.render(
      <StudioStorageContext.Provider value={storage}>{node}</StudioStorageContext.Provider>,
    ),
  )
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.append(container)
  window.localStorage.removeItem('katib-studio.wall-language')
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  vi.unstubAllGlobals()
})

describe('SmallScreenGate (ADR 0150)', () => {
  it('gates a compact screen when enabled: the one line shows, the app does not', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled>
        <div data-testid="the-app" />
      </SmallScreenGate>,
    )
    expect(container.querySelector('h1')?.textContent).toBe('Katib Studio needs a bigger screen.')
    expect(container.querySelector('[data-testid="the-app"]')).toBeNull()
  })

  it('shows ONE language at a time — English view carries no Arabic text', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled>
        <div />
      </SmallScreenGate>,
    )
    const main = container.querySelector('main')
    expect(main?.getAttribute('lang')).toBe('en')
    expect(main?.getAttribute('dir')).toBe('ltr')
    expect(main?.querySelector('h1')?.textContent).not.toMatch(/استديو/)
    // The one Arabic string on screen is the switcher's own name for itself.
    expect(container.querySelector('button')?.textContent).toBe('العربية')
  })

  it('the language button switches to Arabic — the ruled name, RTL, remembered', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled>
        <div />
      </SmallScreenGate>,
    )
    act(() => container.querySelector('button')?.click())
    const main = container.querySelector('main')
    expect(main?.querySelector('h1')?.textContent).toBe('استديو الكاتب يحتاج شاشة أكبر.')
    expect(main?.getAttribute('lang')).toBe('ar')
    expect(main?.getAttribute('dir')).toBe('rtl')
    expect(container.querySelector('button')?.textContent).toBe('English')
    expect(window.localStorage.getItem('katib-studio.wall-language')).toBe('ar')
  })

  it('a remembered choice wins on the next visit', () => {
    stubMatchMedia(true)
    window.localStorage.setItem('katib-studio.wall-language', 'ar')
    mount(
      <SmallScreenGate enabled>
        <div />
      </SmallScreenGate>,
    )
    expect(container.querySelector('h1')?.textContent).toBe('استديو الكاتب يحتاج شاشة أكبر.')
  })

  it('wears the identity symbol beside the name — the one lockup pairing (ADR 0152 part d)', () => {
    stubMatchMedia(true)
    mount(
      <SmallScreenGate enabled>
        <div />
      </SmallScreenGate>,
    )
    // English: the mark wraps exactly the name, the symbol is decoration, and the
    // ruled line's TEXT is untouched (the textContent tests above stay the proof).
    const mark = container.querySelector('h1 .ssg-mark')
    expect(mark?.textContent).toBe('Katib Studio')
    expect(mark?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    // Arabic: same pairing around the ruled Arabic name; §9's symbol-right order
    // comes from the RTL direction the gate already sets, not from new markup.
    act(() => container.querySelector('button')?.click())
    const arMark = container.querySelector('h1 .ssg-mark')
    expect(arMark?.textContent).toBe('استديو الكاتب')
    expect(arMark?.querySelector('svg')).not.toBeNull()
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
})
