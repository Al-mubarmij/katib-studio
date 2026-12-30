import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { HelpWindow } from './HelpWindow'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { lazyViewReady } from '@/testLazyReady'

/**
 * HELP ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mocks 75 and 76): the window
 * sheet opens on its search and its sections' pages as cards of rows, and a page pushes in with
 * "Back to Studio help", reading the phone's way where it has one. An opening at a topic lands
 * on that page.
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

async function openHelp(topic: string | null = null) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => root?.render(<HelpWindow open onClose={() => {}} topic={topic} onOpenTutorial={() => {}} />))
  await lazyViewReady(() => document.body, '.phone-window--help')
}

const layer = () => document.querySelector<HTMLElement>('.phone-sheet-layer')!
const rows = () => [...document.querySelectorAll<HTMLButtonElement>('.phone-window__list:not([hidden]) .phone-item__main')]
const title = () => document.querySelector('.phone-sheet__title')?.textContent
const page = () => document.querySelector<HTMLElement>('.phone-help__page')

describe('Help on a phone (ADR 0247 point 3)', () => {
  it('opens on its search and its sections’ pages as cards of rows', async () => {
    await openHelp()
    expect(title()).toBe('Studio help')
    expect(document.querySelector('input[type="search"]')?.getAttribute('placeholder')).toBe('Search help')
    expect([...document.querySelectorAll('.phone-group__heading')].map((heading) => heading.textContent)).toEqual([
      'Start here',
      'Writing',
      'The pipeline',
      'Deliverables',
      'Keeping your work',
      'Working with others',
    ])
    expect(rows()[0]?.textContent).toBe('Getting started')
    expect(page()).toBeNull()
    await expectAxeClean(layer())
  })

  it('pushes a page with Back to Studio help, and Back returns to its row', async () => {
    await openHelp()
    const second = rows()[1]!
    const name = second.textContent
    act(() => second.click())
    const back = document.querySelector<HTMLButtonElement>('.phone-sheet__back')
    expect(back?.getAttribute('aria-label')).toBe('Back to Studio help')
    expect(document.activeElement).toBe(back)
    expect(title()).toBe(name)
    expect(page()?.getAttribute('aria-label')).toBe(name)
    expect(rows()).toHaveLength(0)
    await expectAxeClean(layer())
    act(() => back?.click())
    expect(page()).toBeNull()
    expect(document.activeElement).toBe(rows()[1])
  })

  it('reads the phone’s way: Getting started names the + button, not the desk’s menu', async () => {
    await openHelp('getting-started')
    const text = page()?.textContent ?? ''
    expect(text).toContain('the + button in the Library')
    expect(text).not.toContain('File > New project')
    expect(page()?.querySelector('.phone-window__button')?.textContent).toBe('Open the YouTube video tutorial project')
  })

  it('lands on the page a topic names', async () => {
    await openHelp('project-tree')
    expect(page()).not.toBeNull()
    expect(document.querySelector('.phone-sheet__back')).not.toBeNull()
  })
})
