import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { AboutWindow } from './AboutWindow'

/**
 * The About window's contract (ADR 0152 part d): the standard About surface holds
 * the identity and the rights line, and nothing invented — no version (the app has
 * no real version source), no tagline, no prose. The identity block is the
 * delivered bilingual lockup's own order: symbol, English name, Arabic name, each
 * script in its natural direction (KATIB-VISUAL-IDENTITY.md §9).
 */

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
})

function mount(open = true) {
  root = createRoot(container)
  act(() => root?.render(<AboutWindow open={open} onClose={() => {}} />))
}

describe('AboutWindow (ADR 0152 part d)', () => {
  it('is the standard modal window, named for what it is', () => {
    mount()
    const dialog = container.querySelector('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.getAttribute('aria-modal')).toBe('true')
    expect(dialog?.getAttribute('aria-label')).toBe('About Katib Studio')
  })

  it('wears the identity symbol as decoration — the names carry the meaning', () => {
    mount()
    const symbol = container.querySelector('.aw-symbol')
    expect(symbol).not.toBeNull()
    expect(symbol?.tagName.toLowerCase()).toBe('svg')
    expect(symbol?.getAttribute('aria-hidden')).toBe('true')
  })

  it('shows both names, each script in its own direction (§9)', () => {
    mount()
    const names = [...container.querySelectorAll('.aw-name')].map((el) => el.textContent?.trim())
    expect(names).toEqual(['Katib Studio', 'استديو الكاتب'])
    const arabic = container.querySelector('.aw-name--ar')
    expect(arabic?.getAttribute('lang')).toBe('ar')
    expect(arabic?.getAttribute('dir')).toBe('rtl')
  })

  it('states the LICENSE’s own rights line and claims NO version — none exists to claim', () => {
    mount()
    expect(container.querySelector('.aw-rights')?.textContent).toBe(
      'Copyright © 2026 Monzir Zaroug (Monzir Bashir). All Rights Reserved.',
    )
    // The omission is the decision (ADR 0004: no invented values): nothing on the
    // panel may read as a version until a release process mints a real one.
    expect(container.textContent).not.toMatch(/version/i)
    expect(container.textContent).not.toMatch(/\d+\.\d+/)
  })

  it('renders nothing while closed', () => {
    mount(false)
    expect(container.querySelector('[role="dialog"]')).toBeNull()
  })
})
