import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { HelpWindow } from './HelpWindow'
import { COMPACT_QUERY } from '@/shared/useCompactShell'

/**
 * HELP ON A PHONE (ADR 0247 point 3; `reference/patterns/a-window-on-a-phone.md` rows 3 and 4):
 * the window's search and its list of pages are the sheet's first screen, and a page pushes in
 * with "Back to Studio help". An opening at a topic lands on that page.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  // jsdom has no element scrolling; the window starts each page at its top with it.
  Object.defineProperty(HTMLElement.prototype, 'scrollTo', { configurable: true, value: () => {} })
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  Reflect.deleteProperty(HTMLElement.prototype, 'scrollTo')
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function openHelp(topic: string | null = null) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(<HelpWindow open onClose={() => {}} topic={topic} onOpenTutorial={() => {}} />))
}

const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.sw-list__row')]
const pane = () => document.querySelector<HTMLElement>('.hw-pane')

describe('Help on a phone (ADR 0247 point 3)', () => {
  it('opens on its search and its pages as a list', async () => {
    openHelp()
    expect(document.querySelector('input[type="search"]')).not.toBeNull()
    expect(rows()[0]?.textContent).toBe('Getting started')
    expect(pane()?.hasAttribute('hidden')).toBe(true)
    await expectAxeClean(host!)
  })

  it('pushes a page with Back to Studio help, and Back returns to its row', async () => {
    openHelp()
    const second = rows()[1]!
    const title = second.textContent
    act(() => second.click())
    const back = document.querySelector<HTMLButtonElement>('.sw-page-bar__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Studio help')
    expect(document.activeElement).toBe(back)
    expect(pane()?.hasAttribute('hidden')).toBe(false)
    expect(pane()?.querySelector('h3')?.textContent).toBe(title)
    expect(document.querySelector('.hw-rail')?.hasAttribute('hidden')).toBe(true)
    await expectAxeClean(host!)
    act(() => back?.click())
    expect(document.querySelector('.hw-rail')?.hasAttribute('hidden')).toBe(false)
    expect(document.activeElement).toBe(rows()[1])
  })

  it('lands on the page a topic names', () => {
    openHelp('project-tree')
    expect(pane()?.hasAttribute('hidden')).toBe(false)
    expect(pane()?.querySelector('h3')?.id).toBe('hw-title-project-tree')
    expect(document.querySelector('.sw-page-bar__back')).not.toBeNull()
  })
})
